import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const SLUG = "dep49-rdef-2025";

function loadEnv() {
  const env = {};
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}
const env = loadEnv();
const sql = postgres(env.DATABASE_URL ?? "postgres://ef@127.0.0.1:5432/enfance_famille", { max: 1 });

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const LANG = opt("lang");
if (!LANG) {
  console.error("usage: node scripts/doc-build-md.mjs --lang ru [--publish]");
  process.exit(1);
}
const PUBLISH = args.includes("--publish");

const [doc] = await sql`select id, title from documents where slug = ${SLUG}`;
const rows = await sql`
  select seq, kind, fr_text, text, status, ai_model from translation_segments
  where document_id = ${doc.id} and lang = ${LANG} and seq > 0 order by seq`;

if (!rows.length) {
  console.error("no segments for lang", LANG);
  process.exit(1);
}

const missing = rows.filter((r) => r.status !== "verified" && r.status !== "published" || !r.text);
const failed = rows.filter((r) => r.status === "failed");
console.log(`segments: ${rows.length}, incomplete: ${missing.length} (failed: ${failed.length})`);
if (missing.length && !args.includes("--force")) {
  console.log("refusing to build; use --force to build with FR fallbacks");
  if (failed.length)
    console.log(failed.slice(0, 20).map((r) => `seq ${r.seq} [${r.qa_issues}]`).join("\n"));
  await sql.end();
  process.exit(2);
}

const parts = [];
for (const r of rows) {
  const txt = (r.status === "verified" || r.status === "published") && r.text ? r.text : r.fr_text;
  let t = txt.trim();
  if (r.kind === "label" && !/^\*\*/.test(t)) t = `**${t.replace(/^\*\*|\*\*$/g, "")}**`;
  parts.push(t);
}
const body = parts.join("\n\n") + "\n";
const titleRow = await sql`
  select text, status from translation_segments where document_id=${doc.id} and lang=${LANG} and seq=0`;
let title = doc.title;
if (titleRow[0]?.text && (titleRow[0].status === "verified" || titleRow[0].status === "published"))
  title = titleRow[0].text;

const model = rows.find((r) => r.ai_model)?.ai_model ?? null;

const contentMd = `# ${title}\n\n${body}`;
const OUT_DIR = "data/translations";

if (PUBLISH) {
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, `${SLUG}.${LANG}.md`);
  writeFileSync(outPath, contentMd, "utf8");
  console.log(`published: ${LANG} -> ${outPath} (${body.length} chars, title: ${title})`);
} else {
  const out = process.env.TEMP ?? "/tmp";
  writeFileSync(`${out}/built-${LANG}.md`, contentMd, "utf8");
  console.log(`preview written: ${out}/built-${LANG}.md (${contentMd.length} chars)`);
}
await sql.end();
