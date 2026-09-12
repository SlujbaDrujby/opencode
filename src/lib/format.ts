export function formatDateTime(
  date: Date | string | null | undefined,
  locale: string,
): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  const options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  };
  try {
    return new Intl.DateTimeFormat(locale, options).format(d);
  } catch {
    return new Intl.DateTimeFormat("fr", options).format(d);
  }
}
