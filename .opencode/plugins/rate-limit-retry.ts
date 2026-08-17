const DEFAULT_CONFIG = {
  enabled: true,
  maxRetries: 5,
  baseDelayMs: 5000,
  maxDelayMs: 30000,
  jitterFactor: 0.2,
  continueText: "продолжай",
  errorPatterns: [
    "quota exceeded",
    "rate limit",
    "rate_limit",
    "too many requests",
    "RESOURCE_EXHAUSTED",
    "statusCode 429",
    "429",
    "Please retry in",
    "exceeded your current quota",
    "usage exceeded",
    "503",
    "request queue is full",
    "queue is full",
    "the service is overloaded",
    "overloaded",
    "service unavailable",
    "streaming response failed",
  ],
  excludePatterns: [
    "context",
    "context length",
    "too long",
    "maximum context",
    "maximum prompt length",
    "exceeds the maximum",
    "prompt topper",
    "max tokens",
  ],
}

function loadConfig() {
  const fs = require("fs")
  const path = require("path")
  const configPaths = [
    path.join(process.env.HOME || "~", ".config", "opencode", "rate-limit-retry.json"),
    path.join(process.cwd(), ".opencode", "rate-limit-retry.json"),
    path.join(process.cwd(), "rate-limit-retry.json"),
  ]
  for (const configPath of configPaths) {
    try {
      if (fs.existsSync(configPath)) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(configPath, "utf-8")) }
      }
    } catch {}
  }
  return DEFAULT_CONFIG
}

function deepCollectStrings(obj: any, depth = 0): string[] {
  if (depth > 5 || obj === null || obj === undefined) return []
  if (typeof obj === "string") return [obj]
  if (typeof obj === "number") return [String(obj)]
  if (typeof obj === "boolean") return [String(obj)]
  if (Array.isArray(obj)) return obj.flatMap((v) => deepCollectStrings(v, depth + 1))
  return Object.values(obj).flatMap((v) => deepCollectStrings(v, depth + 1))
}

function collectErrorTexts(error: any): string[] {
  const texts: string[] = []
  if (!error) return texts

  if (typeof error === "object") {
    if (error.name) texts.push(String(error.name))
    if (error.message) texts.push(String(error.message))
    if (error.statusCode) texts.push(String(error.statusCode))
    if (error.status) texts.push(String(error.status))
    if (error.error && typeof error.error === "object") {
      if (error.error.name) texts.push(String(error.error.name))
      if (error.error.message) texts.push(String(error.error.message))
      if (error.error.statusCode) texts.push(String(error.error.statusCode))
    }
    if (error.data && typeof error.data === "object") {
      if (error.data.statusCode) texts.push(String(error.data.statusCode))
      if (error.data.message) texts.push(String(error.data.message))
      if (error.data.responseBody) texts.push(String(error.data.responseBody))
      if (error.data.error && typeof error.data.error === "object") {
        if (error.data.error.statusCode) texts.push(String(error.data.error.statusCode))
        if (error.data.error.message) texts.push(String(error.data.error.message))
      }
    }
  } else {
    texts.push(String(error))
  }
  texts.push(...deepCollectStrings(error))
  return texts
}

function matchAny(text: string, patterns: string[]): boolean {
  const lower = text.toLowerCase()
  return patterns.some((p) => lower.includes(p.toLowerCase()))
}

function isTransientProviderError(error: any, patterns: string[], exclusions: string[]): boolean {
  const texts = collectErrorTexts(error)
  const allText = texts.join(" ").toLowerCase()
  if (exclusions.some((p) => allText.includes(p.toLowerCase()))) return false
  return patterns.some((p) => allText.includes(p.toLowerCase()))
}

function calculateDelay(attempt: number, baseDelayMs: number, maxDelayMs: number, jitterFactor: number): number {
  const exponential = Math.min(baseDelayMs * Math.pow(2, attempt), maxDelayMs)
  const jitter = exponential * jitterFactor * (Math.random() * 2 - 1)
  return Math.max(0, Math.round(exponential + jitter))
}

function isSessionErrorEvent(event: any): boolean {
  return (
    event.type === "session.error" &&
    typeof event.properties === "object" &&
    event.properties !== null &&
    "sessionID" in event.properties &&
    "error" in event.properties
  )
}

function isMessageUpdatedEvent(event: any): boolean {
  return (
    event.type === "message.updated" &&
    typeof event.properties === "object" &&
    event.properties !== null &&
    "info" in event.properties
  )
}

export default {
  id: "rate-limit-retry",
  async server({ client }: { client: any }) {
    const fs = await import("fs")
    const path = await import("path")
    const config = loadConfig()
    if (!config.enabled) return {}

    const userHome = process.env.HOME || process.env.USERPROFILE || "~"
    const debugLogPath = path.join(userHome, ".config", "opencode", "rate-limit-retry-debug.log")
    function writeDebugLog(content: string) {
      try {
        fs.appendFileSync(debugLogPath, `[${new Date().toISOString()}] ${content}\n`)
      } catch {}
    }
    writeDebugLog("[SYSTEM] rate-limit-retry plugin loaded")

    const retryState = new Map<string, { attempts: number; lastAttemptTime: number; currentModel: any }>()
    const retryingSessions = new Set<string>()
    const sessionModels = new Map<string, { providerID: string; modelID: string }>()
    const seenErrors = new Map<string, { key: string; timestamp: number }>()

    const fireAndForget = (work: () => Promise<void>) => {
      work().catch((error) => writeDebugLog(`[HOOK-ERROR] ${JSON.stringify(error)}`))
    }

    return {
      async event({ event }: { event: any }) {
        if (isMessageUpdatedEvent(event)) {
          const info = event.properties.info
          if (info?.providerID && info?.modelID && info?.sessionID && info.role === "assistant") {
            sessionModels.set(info.sessionID, { providerID: info.providerID, modelID: info.modelID })
          }
          return
        }

        if (!isSessionErrorEvent(event)) return

        const { sessionID, error } = event.properties
        writeDebugLog(`[EVENT] session.error for ${sessionID}`)

        if (!isTransientProviderError(error, config.errorPatterns, config.excludePatterns)) {
          writeDebugLog(`[SKIP] not a transient provider error`)
          return
        }

        const errorKey = collectErrorTexts(error).join(" ").substring(0, 120)
        const last = seenErrors.get(sessionID)
        if (last && last.key === errorKey && Date.now() - last.timestamp < 8000) {
          writeDebugLog(`[SKIP] duplicate error already handled for ${sessionID}`)
          return
        }
        seenErrors.set(sessionID, { key: errorKey, timestamp: Date.now() })

        writeDebugLog(`[MATCH] transient provider error: ${errorKey}`)

        if (retryingSessions.has(sessionID)) {
          writeDebugLog(`[SKIP] already retrying session ${sessionID}`)
          return
        }

        let state = retryState.get(sessionID)
        if (!state || Date.now() - state.lastAttemptTime > 300000) {
          state = { attempts: 0, lastAttemptTime: Date.now(), currentModel: sessionModels.get(sessionID) || null }
          retryState.set(sessionID, state)
        }

        if (state.attempts >= config.maxRetries) {
          writeDebugLog(`[SKIP] max retries reached for ${sessionID} (${state.attempts})`)
          retryState.delete(sessionID)
          return
        }

        const model = state.currentModel || sessionModels.get(sessionID)
        if (!model) {
          writeDebugLog(`[SKIP] no model known for session ${sessionID}`)
          return
        }

        state.attempts++
        state.lastAttemptTime = Date.now()
        retryingSessions.add(sessionID)
        const attempt = state.attempts

        const delay = calculateDelay(attempt - 1, config.baseDelayMs, config.maxDelayMs, config.jitterFactor)
        writeDebugLog(`[RETRY] attempt ${attempt}/${config.maxRetries} for ${sessionID}, waiting ${Math.round(delay / 1000)}s`)
        fireAndForget(async () => {
          try {
            await new Promise((resolve) => setTimeout(resolve, delay))
            await client.session.promptAsync({
              path: { id: sessionID },
              body: {
                parts: [{ type: "text", text: config.continueText }],
                model: { providerID: model.providerID, modelID: model.modelID },
              },
            })
            writeDebugLog(`[RETRY] continue prompt "${config.continueText}" sent to ${sessionID}`)
          } catch (e: any) {
            writeDebugLog(`[RETRY] continue prompt failed: ${JSON.stringify(e)}`)
          } finally {
            retryingSessions.delete(sessionID)
          }
        })
      },
    }
  },
}