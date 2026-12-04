import { stringWidth } from "./string-width"

export function titlecase(str: string) {
  return str.replace(/\b\w/g, (c) => c.toUpperCase())
}

export function time(input: number): string {
  const date = new Date(input)
  return date.toLocaleTimeString(undefined, { timeStyle: "short" })
}

const clockFormat = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
})

const dayFormat = new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "2-digit" })
const fullDayFormat = new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "2-digit", year: "numeric" })

/** The transcript's clock: seconds included, read the same way in every place that shows a message time. */
export function clock(input: number): string {
  return clockFormat.format(input)
}

// The machine locale decides whether a date reads "04.12" or "12/04"; the transcript always reads
// day, month, year separated by dots, so the same message looks the same on Windows and in WSL.
function dottedDay(format: Intl.DateTimeFormat, input: number) {
  const parts = format.formatToParts(input)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return { day: value("day"), month: value("month"), year: value("year") }
}

/** The clock, then the full day: the order a reader finds a message by. */
export function timedate(input: number): string {
  const day = dottedDay(fullDayFormat, input)
  return `${clock(input)} ${day.day}.${day.month}.${day.year}`
}

/** The clock, prefixed with its day when the message is not from today. */
export function stamp(input: number): string {
  const date = new Date(input)
  const now = new Date()
  if (date.toDateString() === now.toDateString()) return clock(input)
  const day = dottedDay(dayFormat, input)
  return `${day.day}.${day.month} ${clock(input)}`
}

// A prompt carries its own send time in its text: the quota-rotate plugin appends
// a lone local "HH:MM:SS DD.MM.YYYY" line. Prompts written before 02.12.2026 carry
// the date first, the oldest ones in brackets; all are shown in the same order.
// The transcript shows the time once, so the raw line is split off the body.
const promptStamp =
  /(^|\n)(?:\[время сообщения: (\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}:\d{2})\]|(\d{2}:\d{2}:\d{2}) (\d{2}\.\d{2}\.\d{4})|(\d{2}\.\d{2}\.\d{4}) (\d{2}:\d{2}:\d{2}))\s*$/

/** Splits a prompt's trailing send time from its text. */
export function splitPromptStamp(text: string) {
  const match = promptStamp.exec(text)
  if (!match) return { body: text, stamp: undefined as string | undefined }
  const stamp = match[2] ? `${match[5]} ${match[4]}.${match[3]}.${match[2]}` : `${match[9] ?? match[6]} ${match[8] ?? match[7]}`
  return { body: text.slice(0, match.index).trimEnd(), stamp }
}

export function datetime(input: number): string {
  const day = dottedDay(fullDayFormat, input)
  return `${time(input)} · ${day.day}.${day.month}.${day.year}`
}

export function number(num: number): string {
  // 999950+ would round to "1000.0K"
  if (num >= 999950) {
    return (num / 1000000).toFixed(1) + "M"
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K"
  }
  return num.toString()
}

export { duration } from "@opencode/util/duration"

export function truncate(str: string, len: number): string {
  if (str.length <= len) return str
  return str.slice(0, len - 1) + "…"
}

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })

export function graphemes(str: string) {
  return Array.from(graphemeSegmenter.segment(str), (item) => item.segment)
}

export function takeWidth(str: string, width: number) {
  if (width <= 0) return ""
  if (stringWidth(str) <= width) return str

  const result: string[] = []
  let used = 0
  for (const segment of graphemes(str)) {
    const next = stringWidth(segment)
    if (used + next > width) break
    result.push(segment)
    used += next
  }
  return result.join("")
}

export function truncateWidth(str: string, width: number): string {
  if (width <= 0) return ""
  if (stringWidth(str) <= width) return str
  if (width === 1) return "…"
  return takeWidth(str, width - 1) + "…"
}

export function truncateLeft(str: string, len: number): string {
  if (str.length <= len) return str
  return "…" + str.slice(-(len - 1))
}

export function truncateMiddle(str: string, maxLength: number = 35): string {
  if (maxLength <= 0) return ""
  if (str.length <= maxLength) return str

  const ellipsis = "…"
  const keepStart = Math.ceil((maxLength - ellipsis.length) / 2)
  const keepEnd = Math.floor((maxLength - ellipsis.length) / 2)
  if (keepEnd <= 0) return str.slice(0, keepStart) + ellipsis

  return str.slice(0, keepStart) + ellipsis + str.slice(-keepEnd)
}

export * as Locale from "./locale"
