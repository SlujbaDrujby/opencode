export * as ModelRetry from "./model-retry.js"

import { AIError, isFreeTierLimit, isThrottleFailure } from "@opencode/ai/effect"
import { Clock, Duration, Effect, Pull, Schedule } from "effect"

interface Input {
  readonly cause: AIError
  readonly retry: boolean
}

/** Bound provider-requested delays so a hostile or buggy retry-after cannot stall a call for hours. */
const RETRY_AFTER_MAX = Duration.toMillis("15 minutes")

// A 429 is transient, but the provider's own retry-after for it can point at the next day
// while the window actually clears within minutes. Throttled attempts get a ladder
// instead, so a step recovers on its own.
//
// OpenCode's free tier reports its per-IP window as a quota error, and that window clears once the
// public address rotates — which takes about half a minute. Its attempts follow the rotation
// closely: every 5 seconds, so the one right after the address changes lands within seconds of the
// new address instead of waiting out a growing gap. The count is what bounds the wait: 120
// attempts at 5 seconds cover ten minutes, the worst case for a rotation (the server waits up to
// seven minutes for an OCI address quota, plus the client's own retries).
//
// A provider's own rate limit keeps the growing gaps: its window clears on the provider's
// schedule, and hammering it every few seconds burns the budget that would have let the next
// attempt through.
//
// Overridable for experimentation, in seconds.
const requestedThrottleDelays = (process.env.OPENCODE_RETRY_429_DELAYS ?? "")
  .split(",")
  .map((value) => Number.parseInt(value.trim(), 10))
  .filter((value) => Number.isInteger(value) && value >= 0)
  .map((seconds) => Duration.toMillis(Duration.seconds(seconds)))
const requestedFreeTierRetries = Number.parseInt(process.env.OPENCODE_RETRY_429_RETRIES ?? "", 10)
const FREE_TIER_RETRIES =
  Number.isInteger(requestedFreeTierRetries) && requestedFreeTierRetries > 0
    ? Math.min(requestedFreeTierRetries, 600)
    : 120
const FREE_TIER_GAP = Duration.toMillis(Duration.seconds(5))
const THROTTLE_DELAYS = requestedThrottleDelays.length
  ? requestedThrottleDelays
  : [20, 30, 45, 60, 90, 120, 180, 240, 300, 300].map((seconds) =>
      Duration.toMillis(Duration.seconds(seconds)),
    )
const FREE_TIER_DELAYS = requestedThrottleDelays.length
  ? requestedThrottleDelays
  : Array.from({ length: FREE_TIER_RETRIES }, () => FREE_TIER_GAP)

const retryAfter = (input: Input) => {
  if (input.cause.reason._tag === "RateLimit" || input.cause.reason._tag === "Provider")
    return input.cause.reason.retryAfterMs === undefined
      ? undefined
      : Math.min(input.cause.reason.retryAfterMs, RETRY_AFTER_MAX)
  return undefined
}

// A deployment can raise the retry budget without a rebuild when an upstream
// pool stays dead for minutes (the v1 default of 5 was too low for free-model
// providers). Bounded so a misconfiguration cannot stall a step for hours.
const requestedRetries = Number.parseInt(process.env.OPENCODE_RETRY_MAX_RETRIES ?? "", 10)
const RETRY_MAX_RETRIES =
  Number.isInteger(requestedRetries) && requestedRetries > 0 ? Math.min(requestedRetries, 30) : 10

// Exponential from 2s capped at 10s per gap, for 10 retries: 2, 4, 8, then 10 × 7, about 84s of
// waiting when every attempt fails (67–101s with jitter). `min` takes the faster schedule, so the
// cap applies per gap; `max` with `recurs` bounds the count.
const schedule = Schedule.max([
  Schedule.min([Schedule.exponential("2 seconds"), Schedule.spaced("10 seconds")]),
  Schedule.recurs(RETRY_MAX_RETRIES),
]).pipe(
  Schedule.jittered,
  Schedule.setInputType<Input>(),
  Schedule.modifyDelay(({ input, duration: delay }) => {
    const minimum = retryAfter(input)
    const duration = minimum === undefined ? delay : Duration.max(delay, Duration.millis(minimum))
    return Effect.succeed(Duration.millis(Math.ceil(Duration.toMillis(duration))))
  }),
)

// This machine has no network path to the provider: the host name didn't resolve, or there is no route or interface.
// While that lasts every attempt fails before reaching the provider, and the outage behind it (a router restart, a
// dropped VPN, a laptop between networks) usually outlasts the general allowance, so these retry on their own budget:
// exponential from 2s capped at 30s per gap, for up to an hour after the first one. A refused connection is left out:
// something answered, so it is the server's state.
const UNREACHABLE_CODES = new Set(["ENOTFOUND", "EAI_AGAIN", "ENETUNREACH", "EHOSTUNREACH", "ENETDOWN"])
export const UNREACHABLE_WINDOW = Duration.hours(1)
const UNREACHABLE_GAP_MAX = 30_000

/** Whether the failure says this machine has no network path to the provider's host. */
export const isUnreachable = (error: AIError) =>
  error.reason._tag === "Network" && error.reason.code !== undefined && UNREACHABLE_CODES.has(error.reason.code)

// A certificate failure is permanent until the trust store changes, so another attempt cannot fix it.
const CERTIFICATE_FAILURE =
  /(?:ERR_CERT_|ERR_TLS_CERT_|DEPTH_ZERO_SELF_SIGNED_CERT|SELF_SIGNED_CERT_IN_CHAIN|UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT|CERT_HAS_EXPIRED|CERT_NOT_YET_VALID|CERT_SIGNATURE_FAILURE|CERT_REVOKED|HOSTNAME_MISMATCH|UNKNOWN_CA|certificate verify failed|self[ -]signed certificate)/i

/** Whether the failure is certificate validation that another attempt cannot fix. */
export const isCertificateFailure = (reason: AIError["reason"]) =>
  reason._tag === "Network" && CERTIFICATE_FAILURE.test(`${reason.code ?? ""} ${reason.message}`)

const unreachableSchedule = Schedule.max([
  Schedule.min([Schedule.exponential("2 seconds"), Schedule.spaced(Duration.millis(UNREACHABLE_GAP_MAX))]),
  Schedule.during(UNREACHABLE_WINDOW),
]).pipe(
  Schedule.jittered,
  Schedule.setInputType<Input>(),
  // Jitter scales the capped gap by up to 1.2, so cap it again after.
  Schedule.modifyDelay(({ duration }) =>
    Effect.succeed(Duration.millis(Math.min(Math.ceil(Duration.toMillis(duration)), UNREACHABLE_GAP_MAX))),
  ),
)

// A timed-out attempt already waited minutes before failing, so the general allowance would let a
// dead provider hold a call for most of an hour. Cap those attempts well below it.
const MAX_TIMEOUT_RETRIES = 3

export const policy = Effect.gen(function* () {
  const step = yield* Schedule.toStep(schedule)
  const unreachable = yield* Schedule.toStep(unreachableSchedule)
  let attempt = 1
  let timeouts = 0
  let throttles = 0
  let freeTierThrottles = 0
  return (input: Input) =>
    Effect.gen(function* () {
      if (isCertificateFailure(input.cause.reason)) return undefined
      // A throttle is transient by definition, so it retries even when the classification calls the
      // failure fatal: the free tier reports its per-IP window as an account quota, and the window
      // clears as soon as the public address rotates. Its own retry-after is ignored on purpose.
      if (isThrottleFailure(input.cause)) {
        const freeTier = isFreeTierLimit(input.cause)
        const delay = freeTier ? FREE_TIER_DELAYS[freeTierThrottles] : THROTTLE_DELAYS[throttles]
        if (delay === undefined) return undefined
        if (freeTier) freeTierThrottles++
        else throttles++
        attempt++
        return { attempt, delay, retry: true }
      }
      const now = yield* Clock.currentTimeMillis
      // Unreachable failures don't spend the general allowance, so a flaky link that also drops streams keeps it.
      const next = yield* (input.retry && isUnreachable(input.cause) ? unreachable : step)(now, input).pipe(
        Pull.catchDone(() => Effect.succeed(undefined)),
      )
      if (!next) return undefined
      const [, duration] = next
      attempt++
      if (input.cause.reason._tag === "Timeout") timeouts++
      return {
        attempt,
        delay: Math.ceil(Duration.toMillis(duration)),
        retry: input.retry && timeouts <= MAX_TIMEOUT_RETRIES,
      }
    })
})

/** Retry a buffered model call from scratch; failed attempts never contribute to its returned output. */
export const retry = <A, R>(effect: Effect.Effect<A, AIError, R>) =>
  Effect.gen(function* () {
    const decide = yield* policy
    while (true) {
      const result = yield* Effect.result(effect)
      if (result._tag === "Success") return result.success
      const decision = yield* decide({ cause: result.failure, retry: result.failure.isRetryable })
      if (!decision?.retry) return yield* result.failure
      yield* Effect.sleep(Duration.millis(decision.delay))
    }
  })

// One-shot generations (stateless text, images, decisions) can be billed per attempt, so they retry only failures
// the provider never ran, a few times, with the same backoff and retry-after handling.
const ONE_SHOT_RETRIES = 3
// Only codes that fail before a connection exists: a dropped interface or route can also fail a response already being read.
const NOT_SENT_CODES = new Set(["ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN"])

const notRun = (error: AIError) => {
  if (error.reason._tag === "ContentFilter") return false
  if (error.reason.http !== undefined && error.reason.http.status >= 400) {
    const hint = error.reason.http.headers["x-should-retry"]
    if (hint === "true" || hint === "false") return hint === "true"
  }
  const reason = error.reason
  if (reason._tag === "RateLimit") return true
  if (reason._tag === "Provider") return reason.http?.status === 503 || reason.http?.status === 529
  if (reason._tag === "Network")
    return reason.delivery === "not-sent" || (reason.code !== undefined && NOT_SENT_CODES.has(reason.code))
  return false
}

/** Retry a one-shot call only when the provider clearly didn't run it: rate limits, overload, unreachable hosts. */
export const retryOneShot = <A, R>(effect: Effect.Effect<A, AIError, R>) =>
  Effect.gen(function* () {
    const decide = yield* policy
    let retries = 0
    while (true) {
      const result = yield* Effect.result(effect)
      if (result._tag === "Success") return result.success
      const decision = yield* decide({ cause: result.failure, retry: notRun(result.failure) })
      if (!decision?.retry || retries++ >= ONE_SHOT_RETRIES) return yield* result.failure
      yield* Effect.sleep(Duration.millis(decision.delay))
    }
  })
