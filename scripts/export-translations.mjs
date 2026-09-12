import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const SLUG = "dep49-rdef-2025";
const OUT_DIR = "data/translations";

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

const [doc] = await sql`
  select id, title from documents where slug = ${SLUG}`;
if (!doc) {
  console.error("document not found:", SLUG);
  process.exit(1);
}

const rows = await sql`
  select lang, title, content_md, status, updated_at from translations
  where document_id = ${doc.id} order by lang`;
console.log(`found ${rows.length} translation rows for ${SLUG}`);

mkdirSync(OUT_DIR, { recursive: true });

let written = 0;
for (const r of rows) {
  const file = join(OUT_DIR, `${SLUG}.${r.lang}.md`);
  // В translation.content_md может уже присутствовать ведущий H1 (французский заголовок,
  // добавленный старым doc-build-md). Он дублирует переведённый title из колонки title —
  // срезаем его, файл начинается только с переведённого заголовка.
  const body = r.content_md.replace(/^#\s+.+?(?:\r?\n|$)/, "").replace(/^\r?\n+/, "");
  const content = `# ${r.title}\n\n${body}`;
  writeFileSync(file, content, "utf8");
  written++;
  console.log(
    `  ${r.lang.padEnd(3)} [${r.status.padEnd(10)}] ${r.content_md.length} chars -> ${file}`,
  );
}

const frPath = join("data", "documents", `${SLUG}.md`);
if (existsSync(frPath)) {
  console.log(`fr canonical stays in DB (per convention), disk copy exists: ${frPath}`);
}

console.log(`done, ${written} translations exported`);
await sql.end();