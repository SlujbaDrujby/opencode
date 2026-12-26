import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const DOCUMENTS_DIR = "data/documents";

export const DOC_TITLES: Record<string, string> = {
  "dep49-rdef-2025": "Règlement départemental Enfance-Famille 2025",
};

export type DocFile = {
  slug: string;
  contentMd: string;
  exists: boolean;
  updatedAt: Date | null;
  size: number;
};

function filePath(slug: string): string {
  return join(DOCUMENTS_DIR, `${slug}.md`);
}

export function readDocFile(slug: string): DocFile {
  const p = filePath(slug);
  try {
    const contentMd = readFileSync(p, "utf8");
    const st = statSync(p);
    return { slug, contentMd, exists: true, updatedAt: st.mtime, size: st.size };
  } catch {
    return { slug, contentMd: "", exists: false, updatedAt: null, size: 0 };
  }
}

export function writeDocFile(slug: string, contentMd: string): void {
  mkdirSync(DOCUMENTS_DIR, { recursive: true });
  writeFileSync(filePath(slug), contentMd, "utf8");
}