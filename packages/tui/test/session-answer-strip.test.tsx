import { expect, test } from "bun:test"
import { createTestRenderer } from "@opentui/core/testing"
import { Effect, FileSystem } from "effect"
import { Global } from "@opencode/util/global"
import type { SessionMessageInfo } from "@opencode/client"
import { createEventStream, createFetch, directory, json } from "./fixture/tui-client"
import { tmpdir } from "./fixture/fixture"

// The answer strip names the mode and model that answered, keeps the disclosure centred and
// folds the answer when clicked. The newest turn has no disclosure because it cannot fold yet.
test("the answer strip names the reply and folds it", async () => {
  await using state = await tmpdir()
  const setup = await createTestRenderer({ width: 100, height: 40, kittyKeyboard: true })
  await setup.renderer.setupTerminal()
  setup.renderer.start()
  const session = {
    id: "ses_strip",
    title: "Strip",
    projectID: "proj_test",
    location: { directory },
    cost: 0,
    tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
    time: { created: 0, updated: 0 },
  }
  const model = { providerID: "fixture", id: "fixture" }
  const messages: SessionMessageInfo[] = Array.from({ length: 4 }, (_, i) => [
    {
      type: "user" as const,
      id: `user-${i}`,
      text: `Turn ${String(i).padStart(2, "0")} prompt`,
      time: { created: i * 10 },
    },
    {
      type: "assistant" as const,
      id: `a-${i}`,
      agent: "build",
      model,
      finish: "stop" as const,
      time: { created: i * 10 + 1, completed: i * 10 + 3 },
      content: [{ type: "text" as const, text: `Turn ${String(i).padStart(2, "0")} answer` }],
    },
  ]).flat()
  const calls = createFetch((url) => {
    if (url.pathname === "/api/session") return json({ data: [session], cursor: {} })
    if (url.pathname === `/api/session/${session.id}`) return json({ data: session })
    if (url.pathname === `/api/session/${session.id}/message`) return json({ data: messages.toReversed(), cursor: {} })
    if (url.pathname === `/api/session/${session.id}/inbox` || url.pathname === `/api/session/${session.id}/permission`)
      return json({ data: [] })
  }, createEventStream())
  const server = Bun.serve({ port: 0, idleTimeout: 0, fetch: (request) => calls.fetch(request) })
  const { run } = await import("../src/app")
  const task = Effect.runPromise(
    run({
      app: { name: "test", version: "test", channel: "test" },
      server: { endpoint: { url: server.url.toString() } },
      config: {
        get: async () => ({
          animations: false,
          session: { verbosity: "medium" },
          tabs: { enabled: false },
          experimental: { "transcript-cards": true },
        }),
        update: async () => ({}),
      },
      packages: { prepare: async () => ({ directory: "" }) },
      args: { sessionID: session.id },
      terminalHandoff: async () => ({ renderer: setup.renderer, mode: "dark", complete: () => {} }),
      log: () => {},
    }).pipe(Effect.provide(Global.layerWith({ state: state.path })), Effect.provide(FileSystem.layerNoop({}))),
  )
  try {
    await setup.waitForFrame((frame) => frame.includes("Turn 03 answer"))
    await setup.waitForVisualIdle({ quietFrames: 3 })
    // The newest turn cannot fold yet, so it carries no strip: a bare "Build · fixture/fixture" line
    // is only the strip (the assistant header adds the duration, an older strip adds the disclosure).
    const newest = setup.captureCharFrame().split("\n")
    const bare = newest.filter(
      (line) => line.includes("Build · fixture/fixture") && !line.includes("· 3ms") && !line.includes("Expand response"),
    )
    expect(bare).toEqual([])
    await setup.mockInput.pressKey("g", { ctrl: true })
    await setup.waitForFrame((frame) => frame.includes("Turn 00 prompt"))
    await setup.waitForVisualIdle({ quietFrames: 3 })
    const lines = setup.captureCharFrame().split("\n")
    const folded = lines.findIndex((line) => line.includes("Expand response"))
    expect(folded).toBeGreaterThan(0)
    expect(lines[folded]).toContain("Build · fixture/fixture")
    expect(lines[folded]).toContain("▸")
    expect(setup.captureCharFrame()).not.toContain("Turn 00 answer")
    await setup.mockMouse.click(6, folded)
    await setup.waitForVisualIdle({ quietFrames: 3 })
    const opened = setup.captureCharFrame()
    expect(opened).toContain("Turn 00 answer")
    expect(opened.split("\n")[folded]).toContain("▾")
  } finally {
    setup.renderer.destroy()
    await task
    await server.stop()
  }
}, 20000)
