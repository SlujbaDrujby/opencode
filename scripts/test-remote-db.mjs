import postgres from "postgres";
import { readFileSync } from "node:fs";

const env = {};
for (const line of readFileSync(".env", "utf8").split("\n")) {
  const m = line.trim().match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2];
}

const sql = postgres(env.DATABASE_URL, { max: 1, connect_timeout: 5 });
const rows = await sql`select lang, status, length(content_md) as chars from translations order by lang`;
console.log(rows);
const docs = await sql`select slug, status from documents`;
console.log(docs);
await sql.end();
