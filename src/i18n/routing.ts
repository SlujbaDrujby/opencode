import { defineRouting } from "next-intl/routing";

export const locales = [
  "fr",
  "en",
  "es",
  "uk",
  "ar",
  "fa",
  "ps",
  "tr",
  "ka",
  "ru",
  "hy",
  "tg",
  "am",
  "ce",
  "kk",
  "pt",
] as const;

export type Locale = (typeof locales)[number];

export const isRtl: Record<Locale, boolean> = {
  fr: false,
  ru: false,
  uk: false,
  ar: true,
  fa: true,
  ps: true,
  tg: false,
  am: false,
  en: false,
  tr: false,
  ka: false,
  hy: false,
  kk: false,
  ce: false,
  es: false,
  pt: false,
};

export const localeNames: Record<Locale, string> = {
  fr: "Français",
  ru: "Русский",
  uk: "Українська",
  ar: "العربية",
  fa: "فارسی / دری",
  ps: "پښتو",
  tg: "ትግርኛ",
  am: "አማርኛ",
  en: "English",
  tr: "Türkçe",
  ka: "ქართული",
  hy: "Հայերեն",
  kk: "Қазақша",
  ce: "Нохчийн",
  es: "Español",
  pt: "Português",
};

export const routing = defineRouting({
  locales,
  defaultLocale: "fr",
  localePrefix: "as-needed",
});
