import { readTranslationFile, type TranslationFile } from "@/lib/translation-file";

export const IMMUTABLE_SOURCE_LANG = "fr";
export const EDITABLE_SOURCE_LANG = "ru";
export const DEFAULT_FALLBACK_LANG = "fr";

export type ResolvedContent = {
  lang: string;
  title: string;
  contentMd: string;
  updatedAt: Date | null;
};

export function resolveContent(
  slug: string,
  locale: string,
  sourceLang: string,
): ResolvedContent {
  const candidates = Array.from(
    new Set([locale, DEFAULT_FALLBACK_LANG, sourceLang]),
  );
  let picked: TranslationFile | null = null;
  let source: TranslationFile | null = null;

  for (const lang of candidates) {
    const file = readTranslationFile(slug, lang);
    if (lang === sourceLang) source = file;
    if (!picked && file.exists && file.contentMd.trim() !== "") picked = file;
  }

  const file = picked ?? source;

  return {
    lang: file?.lang ?? locale,
    title: file?.title || source?.title || "",
    contentMd: file?.contentMd ?? "",
    updatedAt: file?.updatedAt ?? null,
  };
}
