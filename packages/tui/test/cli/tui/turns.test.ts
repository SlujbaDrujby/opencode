import { describe, expect, test } from "bun:test"
import type { SessionMessageInfo } from "@opencode/client"
import type { SessionRow } from "../../../src/routes/session/grouping/session"
import { DEFAULT_EXPANDED_TURNS, defaultAnswerExpanded, turnRanges, turnRowMap } from "../../../src/routes/session/turns"

const prompt = (id: string) => ({ id, type: "user", text: id }) as unknown as SessionMessageInfo
const reply = (id: string) => ({ id, type: "assistant" }) as unknown as SessionMessageInfo

const messageRow = (messageID: string) => ({ type: "message", messageID }) as SessionRow
const partRow = (messageID: string, partID: string) => ({ type: "part", ref: { messageID, partID } }) as SessionRow

function fixture() {
  const messages = new Map<string, SessionMessageInfo>([
    ["u1", prompt("u1")],
    ["a1", reply("a1")],
    ["u2", prompt("u2")],
    ["a2", reply("a2")],
  ])
  const rows: SessionRow[] = [
    messageRow("u1"),
    partRow("a1", "text:0"),
    partRow("a1", "text:1"),
    messageRow("u2"),
    partRow("a2", "text:0"),
  ]
  return { rows, message: (id: string) => messages.get(id) }
}

describe("turnRanges", () => {
  test("a prompt opens a turn that runs to the next prompt", () => {
    const { rows, message } = fixture()
    expect(turnRanges(rows, message)).toEqual([
      { promptID: "u1", start: 0, end: 3 },
      { promptID: "u2", start: 3, end: 5 },
    ])
  })

  test("rows before the first prompt belong to no turn", () => {
    const { rows, message } = fixture()
    const leading = [partRow("a0", "text:0"), ...rows]
    expect(turnRanges(leading, message).map((turn) => turn.start)).toEqual([1, 4])
  })

  test("a prompt with attachments but no text still opens a turn", () => {
    const rows = [messageRow("u1"), partRow("a1", "text:0")]
    const message = (id: string) => (id === "u1" ? ({ id, type: "user", text: "" } as SessionMessageInfo) : reply(id))
    expect(turnRanges(rows, message)).toEqual([{ promptID: "u1", start: 0, end: 2 }])
  })

  test("no prompts means no turns", () => {
    expect(turnRanges([partRow("a1", "text:0")], () => undefined)).toEqual([])
  })
})

describe("turnRowMap", () => {
  test("maps every row to the turn that holds it", () => {
    const { rows, message } = fixture()
    const turns = turnRanges(rows, message)
    const map = turnRowMap(rows, turns)
    expect(map.map((turn) => turn?.promptID)).toEqual(["u1", "u1", "u1", "u2", "u2"])
  })
})

describe("defaultAnswerExpanded", () => {
  test("keeps the newest turns open", () => {
    expect(defaultAnswerExpanded(0, 4)).toBe(false)
    expect(defaultAnswerExpanded(1, 4)).toBe(true)
    expect(defaultAnswerExpanded(0, DEFAULT_EXPANDED_TURNS)).toBe(true)
  })
})
