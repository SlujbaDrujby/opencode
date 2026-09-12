import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import postgres from "postgres";

const SLUG = "dep49-rdef-2025";
const MD_PATH = "data/documents/dep49-rdef-2025.md";

function loadEnv() {
  const env = {};
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}
const env = loadEnv();
const sql = postgres(env.DATABASE_URL ?? "postgres://ef@127.0.0.1:5432/enfance_famille", {
  max: 1,
});

const hash = (s) => createHash("sha256").update(s.trim()).digest("hex").slice(0, 16);

const md = readFileSync(MD_PATH, "utf8").replace(/\r\n/g, "\n");
const rawBlocks = md.split(/\n\n+/);

const segments = [];
for (const rb of rawBlocks) {
  const block = rb.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join("\n");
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

const [doc] = await sql`select id, title from documents where slug = ${SLUG}`;
if (!doc) {
  console.error("document not found:", SLUG);
  process.exit(1);
}

await sql.begin(async (tx) => {
  await tx`delete from translation_segments where document_id = ${doc.id}`;
  const rows = segments.map((s, i) => ({
    document_id: doc.id,
    seq: i + 1,
    lang: "fr",
    kind: s.kind,
    fr_text: s.text,
    fr_hash: hash(s.text),
    text: s.text,
    status: "source",
  }));
  rows.unshift({
    document_id: doc.id,
    seq: 0,
    lang: "fr",
    kind: "title",
    fr_text: doc.title,
    fr_hash: hash(doc.title),
    text: doc.title,
    status: "source",
  });
  for (let i = 0; i < rows.length; i += 200) {
    await tx`insert into translation_segments ${tx(rows.slice(i, i + 200))}`;
  }
});

console.log(`segmented: ${segments.length + 1} rows (title + ${segments.length} blocks)`);
const kinds = {};
for (const s of segments) kinds[s.kind] = (kinds[s.kind] ?? 0) + 1;
console.log(kinds);
await sql.end();
