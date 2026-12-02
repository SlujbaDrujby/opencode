import type { SessionMessageInfo } from "@opencode/client"
import type { SessionRow } from "./grouping/session"

/**
 * One prompt and the rows that answer it: the span a transcript card folds. A turn opens at a
 * prompt and closes at the next one, so steered prompts, compaction and idle markers belong to
 * the turn that produced them.
 */
export type TurnRange = {
  promptID: string
  /** Row index of the prompt itself. */
  start: number
  /** Exclusive end; `rows[start]` is the prompt. */
  end: number
}

export function turnRanges(
  rows: readonly SessionRow[],
  message: (messageID: string) => SessionMessageInfo | undefined,
): TurnRange[] {
  const ranges: TurnRange[] = []
  rows.forEach((row, index) => {
    if (row.type !== "message") return
    if (message(row.messageID)?.type !== "user") return
    const previous = ranges.at(-1)
    if (previous) previous.end = index
    ranges.push({ promptID: row.messageID, start: index, end: rows.length })
  })
  return ranges
}

/** Row index to its turn, for gating rows without rescanning the transcript per row. */
export function turnRowMap(rows: readonly SessionRow[], ranges: readonly TurnRange[]): (TurnRange | undefined)[] {
  const map = new Array<TurnRange | undefined>(rows.length)
  for (const range of ranges) for (let index = range.start; index < range.end; index++) map[index] = range
  return map
}

/** Turns shown with their answer open until the reader closes them: the newest ones. */
export const DEFAULT_EXPANDED_TURNS = 3

export function defaultAnswerExpanded(index: number, total: number) {
  return index >= total - DEFAULT_EXPANDED_TURNS
}
