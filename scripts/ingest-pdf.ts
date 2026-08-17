import { execSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename } from "node:path";
import { Client } from "minio";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { changelog, documentVersions, documents, files } from "../src/db/schema";
import { eq } from "drizzle-orm";

const PDF_PATH = process.argv[2] ?? "/home/cyberdj/JurProg/DEP49_202507_RDEF.pdf";
const SLUG = "dep49-rdef-2025";
const MD_PATH = "data/documents/dep49-rdef-2025.md";
const MINIO_BUCKET = "enfance-famille";
const MINIO_KEY = "documents/dep49-rdef-2025/original.pdf";

function loadEnv() {
  const env: Record<string, string> = {};
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}

function extractText(pdfPath: string): string {
  return execSync(`pdftotext -layout -enc UTF-8 "${pdfPath}" -`, {
    encoding: "utf8",
  });
}

const HEADER_RE = /Maine-et-Loire – DEF/;

const TABLE_NOISE = new Set([
  "Bénéficiaires",
  "Conditions de mise en œuvre",
  "Conditions d'attribution",
  "Conditions d'attribution particulières",
  "Procédures",
  "Textes de référence",
  "Démarche",
  "Nature de la prestation",
  "Type de prestations",
  "Type de structures présentes dans le département",
  "Médecin référent protection enfance",
  "Juge des enfants",
  "Intervenants :",
  "Intervenants",
]);

function isHeader(line: string): boolean {
  if (HEADER_RE.test(line)) return true;
  if (/^Titre\s/.test(line)) return true;
  if (/^projet pour l'enfant\.?$/.test(line)) return true;
  if (/^et les usagers$/.test(line)) return true;
  if (/^\d{1,4}$/.test(line)) return true;
  if (TABLE_NOISE.has(line)) return true;
  return false;
}

function cleanLines(raw: string): string[] {
  const out: string[] = [];
  for (const l of raw.split("\n")) {
    const line = l.replace(/^\u000c/, "");
    if (!line.trim()) continue;
    if (/\.{6,}/.test(line)) continue;
    if (isHeader(line.trim())) continue;
    out.push(line);
  }
  return out;
}

const LEVEL1 = /^([IVXL]{1,4})\s*[-–]\s+(.+)$/;
const LEVEL2 = /^([A-Z])-\s+(.+)$/;
const LEVEL3 = /^([a-z])\)\s+(.+)$/;
const LEVEL4 = /^(\d{1,2})-\s+(.+)$/;

const RIGHT_X = 52;

function splitColumns(line: string): {
  left: string;
  right: string;
  rightOnly: boolean;
} {
  const m = line.match(/^ +/);
  const leading = m ? m[0].length : 0;
  if (leading >= RIGHT_X) {
    return { left: "", right: line.trim(), rightOnly: true };
  }
  const parts = line.split(/\s{3,}/).map((p) => p.trim());
  if (parts.length >= 2 && parts[0] !== "") {
    return {
      left: parts[0],
      right: parts.slice(1).join(" "),
      rightOnly: false,
    };
  }
  if (parts.length >= 2 && parts[0] === "") {
    return {
      left: parts[1],
      right: parts.slice(2).join(" "),
      rightOnly: false,
    };
  }
  return { left: parts[0] || parts[1] || "", right: "", rightOnly: false };
}

function isCaps(s: string): boolean {
  return s === s.toUpperCase();
}

function isHeadingLine(s: string): boolean {
  return (
    LEVEL1.test(s) || LEVEL2.test(s) || LEVEL3.test(s) || LEVEL4.test(s)
  );
}

function isNoise(s: string): boolean {
  return (
    TABLE_NOISE.has(s) ||
    s.includes("…") ||
    /^[«]/.test(s) ||
    /^L.ensemble des frais/.test(s) ||
    /remboursés|préalable|Les produits|Seront pris/.test(s)
  );
}

function joinFrom(
  base: string,
  lines: string[],
  i: number,
  maxExtra: number,
  caps: boolean,
): { text: string; next: number } {
  let text = base;
  let j = i;
  let extra = 0;
  while (extra < maxExtra && j + 1 < lines.length) {
    const col = splitColumns(lines[j + 1]);
    if (col.rightOnly) break;
    if (col.right.startsWith("Références")) break;
    const nextT = col.left;
    if (!nextT || isNoise(nextT)) break;
    if (/^(Code|Art\.|Décret|Circulaire|Arrêté)\s/.test(nextT)) break;
    const joinable =
      caps
        ? isCaps(nextT) && !isHeadingLine(nextT) && nextT.length <= 60
        : /^[a-zà-ÿœ]/.test(nextT) ||
          (nextT.length <= 50 && !/\.$/.test(nextT) && !isHeadingLine(nextT));
    if (!joinable) break;
    text += " " + nextT;
    j++;
    extra++;
  }
  return { text, next: j };
}

function toMarkdown(lines: string[]): string {
  const md: string[] = [];
  const refs: string[] = [];
  const flushRefs = () => {
    if (refs.length > 0) {
      md.push("", `**Références :** ${refs.join(" ")}`, "");
      refs.length = 0;
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine.trim()) {
      flushRefs();
      md.push("");
      continue;
    }
    const { left, right, rightOnly } = splitColumns(rawLine);
    if (rightOnly) {
      if (right !== "Références" && !isHeader(right)) refs.push(right);
      continue;
    }
    let m = left.match(LEVEL1);
    if (m && isCaps(m[2])) {
      const base = left + (isCaps(right) && right !== "" ? " " + right : "");
      const { text, next } = joinFrom(base, lines, i, 2, true);
      if (text.length <= 160) {
        flushRefs();
        md.push(`## ${text.replace(/\s{2,}/g, " ").trim()}`);
        i = next;
        continue;
      }
    }
    m = left.match(LEVEL2);
    if (m && isCaps(m[2])) {
      const base = left + (isCaps(right) && right !== "" ? " " + right : "");
      const { text, next } = joinFrom(base, lines, i, 2, true);
      if (text.length <= 160) {
        flushRefs();
        md.push(`### ${text.replace(/\s{2,}/g, " ").trim()}`);
        i = next;
        continue;
      }
    }
    if (
      right.startsWith("Références") &&
      left &&
      left.length <= 70 &&
      /^(Le|La|Les)\s|^L'/.test(left) &&
      !/[.:]$/.test(left)
    ) {
      const headingLeft = left.split(/\s+(?:Code|Art\.)\s/)[0];
      const rest = right.slice("Références".length).trim();
      if (rest) refs.push(rest);
      const { text, next } = joinFrom(headingLeft, lines, i, 3, false);
      flushRefs();
      md.push(`###### ${text.replace(/\s{2,}/g, " ").trim()}`);
      i = next;
      continue;
    }
    m = left.match(LEVEL3);
    if (m && /^[A-ZÀ-ÖØ-Þ]/.test(m[2]) && !/[;:,]$/.test(m[2])) {
      const cont =
        /^(de|d'|à|au|aux|en|des|la|le|les|sur|pour|dans|avec|par|chez|sans|sous|selon|suivant)\s/i.test(
          right,
        )
          ? " " + right
          : "";
      const { text, next } = joinFrom(left + cont, lines, i, 3, false);
      const clean = text
        .replace(/\s+Parquet\s+/g, " ")
        .replace(/\s+Parquet\s*$/, "");
      if (clean.length <= 200) {
        flushRefs();
        md.push(`#### ${clean.replace(/\s{2,}/g, " ").trim()}`);
        i = next;
        continue;
      }
    }
    m = left.match(LEVEL4);
    if (
      m &&
      /^[A-ZÀ-ÖØ-Þ]/.test(m[2]) &&
      !isCaps(m[2]) &&
      !/[;:,]$/.test(m[2])
    ) {
      const cont =
        /^(de|d'|à|au|aux|en|des|la|le|les|sur|pour|dans|avec|par|chez|sans|sous|selon|suivant)\s/i.test(
          right,
        )
          ? " " + right
          : "";
      const { text, next } = joinFrom(left + cont, lines, i, 3, false);
      const clean = text.replace(/\s+Parquet\s*$/, "");
      if (clean.length <= 100) {
        flushRefs();
        md.push(`##### ${clean.replace(/\s{2,}/g, " ").trim()}`);
        i = next;
        continue;
      }
    }
    md.push(left);
    if (right) refs.push(right);
  }
  flushRefs();
  return md.join("\n");
}

async function main() {
  const env = loadEnv();
  const pdfBuf = readFileSync(PDF_PATH);
  const sha256 = createHash("sha256").update(pdfBuf).digest("hex");
  const raw = extractText(PDF_PATH);
  const md = toMarkdown(cleanLines(raw));

  mkdirSync("data/documents", { recursive: true });
  writeFileSync(MD_PATH, md);

  const sql = postgres(env.DATABASE_URL, { max: 1 });
  const db = drizzle(sql);

  const existing = await db.select().from(documents).where(eq(documents.slug, SLUG));
  if (existing.length > 0 && existing[0].content_md === md) {
    console.log("unchanged, skip");
    await sql.end();
    return;
  }

  const minio = new Client({
    endPoint: "127.0.0.1",
    port: 9000,
    useSSL: false,
    accessKey: env.MINIO_ROOT_USER,
    secretKey: env.MINIO_ROOT_PASSWORD,
  });
  await minio.putObject(MINIO_BUCKET, MINIO_KEY, pdfBuf, pdfBuf.length, {
    "Content-Type": "application/pdf",
  });
  console.log("pdf uploaded:", MINIO_KEY);

  let docId: string;
  const isNew = existing.length === 0;
  if (existing.length > 0) {
    docId = existing[0].id;
    await db
      .update(documents)
      .set({ content_md: md, official_hash: sha256, updated_at: new Date() })
      .where(eq(documents.id, docId));
  } else {
    const [doc] = await db
      .insert(documents)
      .values({
        slug: SLUG,
        title: "Règlement départemental Enfance-Famille 2025",
        type: "reglement",
        jurisdiction: "departement",
        region: "49",
        authority: "Département de Maine-et-Loire",
        effective_date: new Date("2025-06-25"),
        status: "published",
        content_md: md,
        official_hash: sha256,
      })
      .returning({ id: documents.id });
    docId = doc.id;
  }

  const versions = await db
    .select({ version: documentVersions.version })
    .from(documentVersions)
    .where(eq(documentVersions.document_id, docId));
  if (versions.length === 0) {
    await db.insert(documentVersions).values({
      document_id: docId,
      version: 1,
      content_md: md,
    });
  }

  const existingFile = await db.select().from(files).where(eq(files.key, MINIO_KEY));
  if (existingFile.length === 0) {
    await db.insert(files).values({
      document_id: docId,
      bucket: MINIO_BUCKET,
      key: MINIO_KEY,
      size: pdfBuf.length,
      mime: "application/pdf",
      sha256,
    });
  }

  if (isNew) {
    await db.insert(changelog).values({ document_id: docId, event: "created" });
  }

  console.log("done:", SLUG, md.length, "chars, sha256", sha256.slice(0, 12));
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
