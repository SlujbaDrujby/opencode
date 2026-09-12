import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import { applyOverrides, type Messages } from "@/lib/i18n-flat";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  let messages: Messages = (await import(`../messages/${locale}.json`))
    .default as Messages;

  try {
    const { db } = await import("@/lib/db");
    const { i18nOverrides } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");
    const rows = await db
      .select({ key: i18nOverrides.key, value: i18nOverrides.value })
      .from(i18nOverrides)
      .where(eq(i18nOverrides.locale, locale));
    if (rows.length) {
      const overrides: Record<string, string> = {};
      for (const r of rows) {
        overrides[r.key] = r.value;
      }
      messages = applyOverrides(messages, overrides) as Messages;
    }
  } catch {
    // DB unreachable (e.g. build without tunnel): serve static messages.
  }

  return {
    locale,
    messages,
  };
});
