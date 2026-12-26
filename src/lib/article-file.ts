import { readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const ARTICLES_DIR = "data/articles";

export type ArticleFile = {
  slug: string;
  title: string;
  contentMd: string;
  exists: boolean;
  updatedAt: Date | null;
};

function filePath(slug: string): string {
  return join(ARTICLES_DIR, `${slug}.md`);
}

export function readArticleFile(slug: string): ArticleFile {
  const p = filePath(slug);
  try {
    const raw = readFileSync(p, "utf8");
    const nl = raw.indexOf("\n");
    const firstLine = nl === -1 ? raw : raw.slice(0, nl);
    const m = firstLine.match(/^#\s+(.+)$/);
    const body = nl === -1 ? "" : raw.slice(nl + 1).replace(/^\r?\n+/, "");
    const st = statSync(p);
    return {
      slug,
      title: m ? m[1].trim() : "",
      contentMd: body,
      exists: true,
      updatedAt: st.mtime,
    };
  } catch {
    return { slug, title: "", contentMd: "", exists: false, updatedAt: null };
  }
}

export function articleFileExists(slug: string): boolean {
  return existsSync(filePath(slug));
}