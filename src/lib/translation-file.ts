import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const TRANSLATIONS_DIR = "data/translations";

export type TranslationFile = {
  lang: string;
  title: string;
  contentMd: string;
  exists: boolean;
  updatedAt: Date | null;
};

function filePath(slug: string, lang: string): string {
  return join(TRANSLATIONS_DIR, `${slug}.${lang}.md`);
}

export function translationFilesDir(): string {
  return TRANSLATIONS_DIR;
}

export function readTranslationFile(
  slug: string,
  lang: string,
): TranslationFile {
  const p = filePath(slug, lang);
  try {
    const raw = readFileSync(p, "utf8");
    const nl = raw.indexOf("\n");
    const firstLine = nl === -1 ? raw : raw.slice(0, nl);
    const m = firstLine.match(/^#\s+(.+)$/);
    const body = nl === -1 ? "" : raw.slice(nl + 1).replace(/^\r?\n+/, "");
    const st = statSync(p);
    return {
      lang,
      title: m ? m[1].trim() : "",
      contentMd: body,
      exists: true,
      updatedAt: st.mtime,
    };
  } catch {
    return { lang, title: "", contentMd: "", exists: false, updatedAt: null };
  }
}

export function writeTranslationFile(
  slug: string,
  lang: string,
  title: string,
  contentMd: string,
): void {
  mkdirSync(TRANSLATIONS_DIR, { recursive: true });
  writeFileSync(filePath(slug, lang), `# ${title}\n\n${contentMd}`, "utf8");
}

export function translationFileExists(slug: string, lang: string): boolean {
  return existsSync(filePath(slug, lang));
}