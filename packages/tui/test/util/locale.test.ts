import { expect, test } from "bun:test"
import { Locale } from "../../src/util/locale"

test("truncates text from the right by terminal width", () => {
  expect(Locale.truncateWidth("abcdefgh", 5)).toBe("abcd…")
  expect(Locale.truncateWidth("ab界cd", 5)).toBe("ab界…")
  expect(Locale.truncateWidth("abcdefgh", 1)).toBe("…")
  expect(Locale.truncateWidth("abcdefgh", 0)).toBe("")
})

test("takes whole graphemes within terminal width", () => {
  expect(Locale.takeWidth("ab界cd", 4)).toBe("ab界")
  expect(Locale.graphemes("a👨‍👩‍👧‍👦b")).toEqual(["a", "👨‍👩‍👧‍👦", "b"])
})

test("rolls the compact form over at the rounding boundary", () => {
  expect(Locale.number(999949)).toBe("999.9K")
  expect(Locale.number(999950)).toBe("1.0M")
  expect(Locale.number(1000000)).toBe("1.0M")
})

test("shows a time with the clock first, then the full day", () => {
  const at = new Date(2026, 11, 2, 6, 39, 22).getTime()
  const value = Locale.timedate(at)
  expect(value).toMatch(/^\d{2}:\d{2}:\d{2} \d{2}\.\d{2}\.\d{4}$/)
  expect(value.endsWith("02.12.2026")).toBe(true)
})

test("splits the prompt's own send time from its text", () => {
  expect(Locale.splitPromptStamp("привет\n\n23:10:45 01.12.2026")).toEqual({
    body: "привет",
    stamp: "23:10:45 01.12.2026",
  })
  expect(Locale.splitPromptStamp("привет\n\n01.12.2026 23:10:45")).toEqual({
    body: "привет",
    stamp: "23:10:45 01.12.2026",
  })
  expect(Locale.splitPromptStamp("привет\n\n[время сообщения: 2026-12-01 23:10:45]")).toEqual({
    body: "привет",
    stamp: "23:10:45 01.12.2026",
  })
  expect(Locale.splitPromptStamp("23:10:45 01.12.2026")).toEqual({ body: "", stamp: "23:10:45 01.12.2026" })
  expect(Locale.splitPromptStamp("привет без времени")).toEqual({ body: "привет без времени", stamp: undefined })
})

test("truncates text in the middle without overflowing small widths", () => {
  expect(Locale.truncateMiddle("abcdefghij", 0)).toBe("")
  expect(Locale.truncateMiddle("abcdefghij", 1)).toBe("…")
  expect(Locale.truncateMiddle("abcdefghij", 2)).toBe("a…")
  expect(Locale.truncateMiddle("abcdefghij", 3)).toBe("a…j")
  expect(Locale.truncateMiddle("abcdefghij", 4)).toBe("ab…j")
  expect(Locale.truncateMiddle("abcdefghij", 9)).toBe("abcd…ghij")
  expect(Locale.truncateMiddle("abcd", 4)).toBe("abcd")
  expect(Locale.truncateMiddle("abcd", 10)).toBe("abcd")
  expect(Locale.truncateMiddle("a", 1)).toBe("a")
})
