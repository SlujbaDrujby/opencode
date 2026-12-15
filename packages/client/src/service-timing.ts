import { shutdownDeadline, shutdownLogFlush } from "./service.js"

export type EnsureTiming = {
  readonly pollInterval: number
  readonly requestTimeout: number
  readonly spawnDelay: number
  readonly maxSpawnDelay: number
  readonly promiseTimeout: number
  readonly stopPollInterval: number
  readonly stopPollAttempts: number
  /** Consecutive timed-out probes before a registered service counts as unresponsive. */
  readonly unresponsiveProbes: number
}

const timings = new WeakMap<object, EnsureTiming>()
const stopPollInterval = 50

// A freshly spawned service registers in ~250 ms, so the poll cadence is a large share of the
// time a client waits for it. Probes are sequential, so the wait between them only matters while
// the connection is refused; both variants give up after promiseTimeout of wall-clock time.
export const defaultEnsureTiming: EnsureTiming = {
  pollInterval: 25,
  // A registered server can block its event loop for seconds while it loads project locations and
  // plugins. A short probe timeout turned that healthy startup into "unresponsive" and the client
  // killed the server mid-boot, so every restart repeated the same boot and the cycle never ended.
  requestTimeout: 10_000,
  // Wait longer than a cold start before a second server competes with the first one.
  spawnDelay: 30_000,
  maxSpawnDelay: 60_000,
  promiseTimeout: 120_000,
  // A service must miss this many probes in a row, not merely be slow once, before it is replaced.
  unresponsiveProbes: 6,
  stopPollInterval,
  // Give a stopping service its whole shutdown deadline before SIGKILL cuts its teardown short.
  stopPollAttempts: Math.ceil((shutdownDeadline + shutdownLogFlush) / stopPollInterval),
}

export function ensureTiming(options: object) {
  return timings.get(options) ?? defaultEnsureTiming
}

// Keep test timing out of the public lifecycle option types.
export function withEnsureTiming<A extends object>(options: A, overrides: Partial<EnsureTiming>): A {
  timings.set(options, { ...defaultEnsureTiming, ...overrides })
  return options
}
