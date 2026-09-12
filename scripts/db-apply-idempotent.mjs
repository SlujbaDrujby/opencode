import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const url =
  process.env.DATABASE_URL ??
  "postgres://ef:b64f3953aaa267bd4674f9fd789ed5dd@localhost:5432/enfance_famille";

const dir = join(process.cwd(), "drizzle");
const journal = JSON.parse(
  readFileSync(join(dir, "meta", "_journal.json"), "utf8"),
);

const IGNORED_CODES = new Set([
  "42P07",
  "42710",
  "42701",
  "42P16",
  "42P06",
  "23505",
]);

const sql = postgres(url, { max: 1, connect_timeout: 10 });

try {
  await sql`create schema if not exists drizzle`;
  await sql`
    create table if not exists drizzle.__drizzle_migrations (
      id serial primary key,
      hash text not null,
      created_at bigint
    )`;

  const applied = await sql`
    select hash, created_at from drizzle.__drizzle_migrations order by id`;
  const appliedHashes = new Set(applied.map((r) => r.hash));

  for (const entry of journal.entries) {
    const file = join(dir, `${entry.tag}.sql`);
    const content = readFileSync(file, "utf8");
    const hash = createHash("sha256").update(content).digest("hex");

    if (appliedHashes.has(hash)) {
      console.log(`= ${entry.tag} (already recorded)`);
      continue;
    }

    const statements = content
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);

    let executed = 0;
    let skipped = 0;
    for (const stmt of statements) {
      try {
        await sql.unsafe(stmt);
        executed++;
      } catch (e) {
        if (IGNORED_CODES.has(e.code)) {
          skipped++;
        } else {
          throw new Error(`${entry.tag}: ${e.message}\n${stmt.slice(0, 120)}`);
        }
      }
    }
    await sql`
      insert into drizzle.__drizzle_migrations (hash, created_at)
      values (${hash}, ${String(entry.when)}::bigint)`;
    console.log(`+ ${entry.tag} (${executed} executed, ${skipped} skipped)`);
  }

  const tables = await sql`
    select tablename from pg_tables where schemaname = 'public' order by 1`;
  console.log("tables:", tables.map((t) => t.tablename).join(", "));
} finally {
  await sql.end();
}
