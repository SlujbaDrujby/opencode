import { locales, type Locale } from "@/i18n/routing";

export const SITE_URL = "https://enfance-famille-49.kdns.fr";

const OG_LOCALE_MAP: Record<Locale, string> = {
  fr: "fr_FR",
  en: "en_US",
  es: "es_ES",
  uk: "uk_UA",
  ar: "ar_SA",
  fa: "fa_IR",
  ps: "ps_AF",
  tr: "tr_TR",
  ka: "ka_GE",
  ru: "ru_RU",
  hy: "hy_AM",
  tg: "ti_ET",
  am: "am_ET",
  ce: "ru_RU",
  kk: "kk_KZ",
  pt: "pt_PT",
};

export function ogLocale(locale: string): string {
  return OG_LOCALE_MAP[locale as Locale] ?? locale;
}

export function localizedUrl(locale: string, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "fr") return `${SITE_URL}${clean}`;
  return `${SITE_URL}/${locale}${clean}`;
}

export function alternatesFor(
  locale: string,
  path = "/",
): {
  canonical: string;
  languages: Record<string, string>;
} {
  const languages: Record<string, string> = { "x-default": localizedUrl("fr", path) };
  for (const l of locales) {
    languages[l] = localizedUrl(l as Locale, path);
  }
  return { canonical: localizedUrl(locale, path), languages };
}