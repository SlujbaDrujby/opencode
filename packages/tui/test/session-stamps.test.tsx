import { expect, test } from "bun:test"
import type { SessionMessageInfo } from "@opencode/client"
import { createAppFixture } from "./fixture/app"
import { directory, json } from "./fixture/tui-client"
import { Locale } from "../src/util/locale"

const id = "ses_stamps"
const time = { created: 1, updated: 1 }
const commentAt = 6_500
const answerAt = 9_000
const compactionAt = 20_000
const messages = [
  { type: "user", id: "msg_1", text: "Hello", time: { created: 1 } },
  {
    type: "assistant",
    id: "msg_2",
    agent: "build",
    model: { providerID: "deepseek", id: "m" },
    time: { created: 5_000, completed: commentAt },
    finish: "tool-calls",
    content: [
      { type: "text", text: "Working on it" },
      {
        type: "tool",
        id: "t1",
        name: "read",
        time: { created: 5_000, completed: 6_000 },
        state: { status: "completed", input: { path: "x.ts" }, content: [], metadata: {} },
      },
    ],
  },
  {
    type: "assistant",
    id: "msg_3",
    agent: "build",
    model: { providerID: "deepseek", id: "m" },
    time: { created: 7_000, completed: answerAt },
    finish: "stop",
    content: [{ type: "text", text: "Done" }],
  },
  {
    type: "compaction",
    id: "msg_4",
    status: "completed",
    reason: "auto",
    summary: "- point",
    time: { created: compactionAt },
  },
]

test("a commentary and a compaction carry their own time stamps", async () => {
  await using app = await createAppFixture({
    width: 100,
    height: 40,
    args: { sessionID: id },
    config: {
      animations: false,
      theme: { name: "opencode" },
      experimental: { "new-designs": true, compaction_fold: false },
    },
    fetch: (url) => {
      const tokens = { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } }
      const session = { id, projectID: "project", title: "Stamps", location: { directory }, cost: 0, tokens, time }
      if (url.pathname === `/api/session/${id}`) return json({ data: session })
      if (url.pathname === `/api/session/${id}/message`)
        return json({ data: messages.toReversed() as unknown as SessionMessageInfo[], cursor: {} })
      if (url.pathname === `/api/session/${id}/inbox`) return json({ data: [] })
      return undefined
    },
  })
  await app.waitForFrame(
    (frame) => frame.includes("Working on it") && frame.includes("Done") && frame.includes("point"),
  )
  const spans = app.captureSpans().lines.flatMap((line) => line.spans)
  const spanOf = (at: number) => spans.find((span) => span.text.trim() === Locale.timedate(at))
  expect(spanOf(commentAt)?.fg.toInts()).toEqual([0, 0, 0, 255])
  expect(spanOf(compactionAt)?.fg.toInts()).toEqual([245, 167, 66, 255])
  expect(spanOf(answerAt)?.fg.toInts()).not.toEqual([0, 0, 0, 255])
  expect(spanOf(answerAt)?.fg.toInts()).not.toEqual([245, 167, 66, 255])
}, 30000)
