import { readFileSync } from "node:fs";
import postgres from "postgres";

const env = {};
for (const line of readFileSync(".env", "utf8").split("\n")) {
  const m = line.trim().match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}
const LANG = process.argv[2];
const DO_APPROVE = process.argv.includes("--approve");
if (!LANG) {
  console.error("usage: node scripts/_review-failed.mjs <lang> [--approve]");
  process.exit(1);
}
const sql = postgres(env.DATABASE_URL);
try {
  const rows = await sql`
    select seq, kind, fr_text, text, qa_issues
    from translation_segments
    where document_id = (select id from documents where slug='dep49-rdef-2025')
      and lang = ${LANG} and status = 'failed'
    order by seq`;
  console.log(`count: ${rows.length}`);
  for (const r of rows) {
    console.log(`== seq ${r.seq} ${r.kind} | ${r.qa_issues}`);
    console.log(`  FR: ${r.fr_text.slice(0, 140).replace(/\n/g, " / ")}`);
    console.log(`  ${LANG}: ${(r.text ?? "").slice(0, 140).replace(/\n/g, " / ")}`);
  }
  if (DO_APPROVE && rows.length) {
    const ids = rows.map((r) => r.seq);
    const res = await sql`
      update translation_segments set status = 'verified', qa_issues = null
      where document_id = (select id from documents where slug='dep49-rdef-2025')
        and lang = ${LANG} and seq = any(${ids})
      returning seq`;
    console.log(`approved: ${res.length}`);
  }
} finally {
  await sql.end();
  process.exit(0);
}