"use server";

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { translationSegments } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { locales } from "@/i18n/routing";
import { writeTranslationFile } from "@/lib/translation-file";
import { writeDocFile, readDocFile } from "@/lib/document-file";

const MD_MAX = 2_000_000;
const TITLE_MAX = 300;

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    throw new Error("forbidden");
  }
  return user;
}

function hash(s: string): string {
  return createHash("sha256").update(s.trim()).digest("hex").slice(0, 16);
}

function segmentMarkdown(md: string): Array<{ kind: string; text: string }> {
  const segments: Array<{ kind: string; text: string }> = [];
  for (const raw of md.split(/\n\n+/)) {
    const block = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .join("\n");
    if (!block) continue;
    let kind = "para";
    let text = block;
    if (/^#{1,6}\s/.test(block)) {
      kind = "heading";
      text = block;
    } else if (/^\|/.test(block)) {
      kind = "table";
      text = block;
    } else if (/^- /.test(block)) {
      kind = "bullet";
      text = block;
    } else if (/^\*\*[^*]+\*\*$/.test(block.replace(/\n/g, ""))) {
      kind = "label";
      text = block.replace(/\n/g, " ");
    }
    segments.push({ kind, text });
  }
  return segments;
}

export async function saveDocText(
  slug: string,
  contentMd: string,
  title?: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (contentMd.length > MD_MAX) return { ok: false, error: "too_long" };

  writeDocFile(slug, contentMd);

  revalidatePath("/", "layout");
  revalidatePath(`/${slug}`, "layout");
  return { ok: true };
}

export async function saveTranslationText(
  slug: string,
  lang: string,
  title: string,
  contentMd: string,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!(locales as readonly string[]).includes(lang) || lang === "fr") {
    return { ok: false, error: "bad_lang" };
  }
  if (contentMd.length > MD_MAX || title.length > TITLE_MAX) {
    return { ok: false, error: "too_long" };
  }

  writeTranslationFile(slug, lang, title, contentMd);

  revalidatePath("/", "layout");
  revalidatePath(`/${slug}`, "layout");
  return { ok: true };
}

export async function resegmentDoc(
  slug: string,
): Promise<{ ok: boolean; changed: number }> {
  await requireAdmin();

  const doc = readDocFile(slug);
  if (!doc.exists) return { ok: false, changed: 0 };

  const frSegs = segmentMarkdown(doc.contentMd);

  const rows = frSegs.map((s, i) => ({
    document_id: slug,
    seq: i,
    lang: "fr",
    kind: s.kind,
    fr_text: s.text,
    fr_hash: hash(s.text),
    text: s.text,
    status: "source",
  }));

  await db.delete(translationSegments).where(
    and(
      eq(translationSegments.document_id, slug),
      eq(translationSegments.lang, "fr"),
    ),
  );
  await db.insert(translationSegments).values(rows);
  revalidatePath("/", "layout");
  return { ok: true, changed: frSegs.length };
}

export type DocBoxColorsInput = Record<
  "frameLight" | "frameDark" | "bgLight" | "bgDark",
  { hex: string; alpha: number }
>;

export type LineColorsInput = Record<
  "level2" | "level3" | "level4" | "level5" | "level6",
  { hex: string; alpha: number }
>;

export async function saveColorDefaults(
  colors: DocBoxColorsInput,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  const KEYS: Array<keyof DocBoxColorsInput> = [
    "frameLight",
    "frameDark",
    "bgLight",
    "bgDark",
  ];
  for (const k of KEYS) {
    const c = colors[k];
    if (!c || typeof c.alpha !== "number" || !/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(c.hex)) {
      return { ok: false, error: "bad_color" };
    }
  }

  const file = join(process.cwd(), "src", "lib", "site-config.ts");
  try {
    const src = readFileSync(file, "utf8");
    const blockPattern = /export const DOC_CONTENT_COLORS = \{[\s\S]*?\} as const;/;
    if (!blockPattern.test(src)) {
      return { ok: false, error: "not_found" };
    }
    const lines = KEYS.map(
      (k) => `  ${k}: { hex: "${colors[k].hex}", alpha: ${colors[k].alpha} },`,
    ).join("\n");
    const next = `export const DOC_CONTENT_COLORS = {\n${lines}\n} as const;`;
    writeFileSync(file, src.replace(blockPattern, next), "utf8");
  } catch {
    return { ok: false, error: "write_failed" };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveLineColorDefaults(
  colors: LineColorsInput,
): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();

  const KEYS: Array<keyof LineColorsInput> = [
    "level2",
    "level3",
    "level4",
    "level5",
    "level6",
  ];
  for (const k of KEYS) {
    const c = colors[k];
    if (!c || typeof c.alpha !== "number" || !/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(c.hex)) {
      return { ok: false, error: "bad_color" };
    }
  }

  const file = join(process.cwd(), "src", "lib", "site-config.ts");
  try {
    const src = readFileSync(file, "utf8");
    const blockPattern = /export const DOC_LINE_COLORS = \{[\s\S]*?\} as const;/;
    if (!blockPattern.test(src)) {
      return { ok: false, error: "not_found" };
    }
    const lines = KEYS.map(
      (k) => `  ${k}: { hex: "${colors[k].hex}", alpha: ${colors[k].alpha} },`,
    ).join("\n");
    const next = `export const DOC_LINE_COLORS = {\n${lines}\n} as const;`;
    writeFileSync(file, src.replace(blockPattern, next), "utf8");
  } catch {
    return { ok: false, error: "write_failed" };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}