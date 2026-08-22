import postgres from "postgres";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SLUG = "dep49-rdef-2025";
const FR_TITLE = "Règlement départemental Enfance-Famille 2025";
const TARGET_LINES = 350;
const MAX_TOKENS = 16000;
const PROMPT_VERSION = "v1";

const LANGS = {
  ru: "Russian",
  en: "English",
  es: "Spanish",
  pt: "Portuguese",
  uk: "Ukrainian",
  ar: "Arabic",
  fa: "Persian (Dari)",
  ps: "Pashto",
  tr: "Turkish",
  ka: "Georgian",
  hy: "Armenian",
  kk: "Kazakh",
  ce: "Chechen",
  tg: "Tigrinya",
  am: "Amharic",
};

const DEFAULT_MODELS = [
  "z-ai/glm-5.2:free",
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
];

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    langs: [],
    models: process.env.TRANSLATE_MODEL ? process.env.TRANSLATE_MODEL.split(",") : [...DEFAULT_MODELS],
    dryRun: false,
    force: false,
  };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--langs" && args[i + 1]) {
      opts.langs = args[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (args[i] === "--model" && args[i + 1]) {
      opts.models = args[++i].split(",").map((s) => s.trim()).filter(Boolean);
    } else if (args[i] === "--dry-run") {
      opts.dryRun = true;
    } else if (args[i] === "--force") {
      opts.force = true;
    }
  }
  return opts;
}

function loadEnv() {
  const env = {};
  const path = join(root, ".env");
  if (existsSync(path)) {
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const m = line.trim().match(/^([A-Z0-9_]+)=(.*)$/);
      if (m) env[m[1]] = m[2];
    }
  }
  return env;
}

function dbUrl(env) {
  let url = process.env.DATABASE_URL || env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL not found (.env or environment)");
    process.exit(1);
  }
  url = url.replace("@postgres:", "@localhost:").replace("@db:", "@localhost:");
  return url;
}

async function fetchDoc(sql) {
  const rows = await sql`
    select id, title, content_md from documents where slug = ${SLUG} limit 1
  `;
  if (rows.length === 0) {
    console.error(`Document "${SLUG}" not found in DB — run ingest first`);
    process.exit(1);
  }
  return rows[0];
}

function chunkLines(lines) {
  const chunks = [];
  let start = 0;
  while (start < lines.length) {
    let end = Math.min(start + TARGET_LINES, lines.length);
    if (end < lines.length) {
      for (let i = end; i > end - 120 && i > start + 50; i--) {
        if (/^#{2,3}\s/.test(lines[i])) {
          end = i;
          break;
        }
      }
    }
    chunks.push({ start, end });
    start = end;
  }
  return chunks;
}

async function callApi(model, apiKey, messages) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: MAX_TOKENS,
      messages,
    }),
    signal: AbortSignal.timeout(300000),
  });
  return res;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function translateChunk(opts, apiKey, langName, chunkText, label) {
  const system = [
    "You are a professional legal translator specializing in French social and child-protection law.",
    `Translate French text into ${langName}.`,
    "Rules:",
    "1. Output ONLY the translated markdown text. No preamble, no explanations, no code fences.",
    "2. Preserve markdown structure exactly: same heading levels (#, ##, ###, ####), lists, bold, empty lines.",
    "3. Translate ALL content completely. Never skip paragraphs, never merge or split sections, never add notes.",
    "4. Keep official French institution and role names in French (e.g. Maison Départementale de la Solidarité, PMI, ASE, juge des enfants), optionally followed by a short translation in parentheses.",
    "5. Keep numbers, dates and legal references unchanged (Art. L222-6, CASF, D147-1 etc).",
    `6. Write naturally in ${langName}, clear enough for families and social workers.`,
  ].join("\n");

  const user = `Translate this section into ${langName}:\n\n${chunkText}`;
  const messages = [
    { role: "system", content: system },
    { role: "user", content: user },
  ];

  let mi = 0;
  const usedModels = new Set();
  const MAX_ATTEMPTS = 12;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const model = opts.models[mi % opts.models.length];
    try {
      const res = await callApi(model, apiKey, messages);
      if (!res.ok) {
        const body = await res.text();
        if ([429, 500, 502, 503, 504].includes(res.status)) {
          mi++;
          usedModels.clear();
          if (attempt < MAX_ATTEMPTS) {
            const wait = Math.min(90000, 5000 * 1.5 ** attempt) + Math.random() * 2000;
            console.log(`    ${label}: HTTP ${res.status} on ${model}, next try in ${Math.round(wait / 1000)}s`);
            await sleep(wait);
            continue;
          }
          throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
        }
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 300)}`);
      }
      const data = await res.json();
      let text = data?.choices?.[0]?.message?.content ?? "";
      text = text.trim().replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/, "").trim();
      const ratio = text.length / Math.max(chunkText.length, 1);
      if (!text || text === chunkText.trim() || ratio < 0.3 || ratio > 2.5) {
        throw new Error(`validation failed (ratio ${ratio.toFixed(2)}, len ${text.length})`);
      }
      usedModels.add(model);
      return { text, models: [...usedModels] };
    } catch (e) {
      if (/validation failed/.test(e.message)) {
        mi++;
        usedModels.clear();
      }
      if (attempt >= MAX_ATTEMPTS) throw e;
      const wait = Math.min(90000, 5000 * 1.5 ** attempt) + Math.random() * 2000;
      console.log(`    ${label}: ${e.message.slice(0, 120)}, retry ${attempt}/${MAX_ATTEMPTS} in ${Math.round(wait / 1000)}s`);
      await sleep(wait);
    }
  }
}

async function translateTitle(opts, apiKey, langName) {
  for (const model of opts.models) {
    const res = await callApi(model, apiKey, [
      { role: "system", content: `Translate the title of a French legal document into ${langName}. Output only the translation.` },
      { role: "user", content: FR_TITLE },
    ]);
    if (!res.ok) continue;
    const data = await res.json();
    const t = data?.choices?.[0]?.message?.content?.trim();
    if (t && t.length > 0 && t.length < 200) return t;
  }
  return null;
}

async function runLang(opts, sql, doc, apiKey, lang) {
  const langName = LANGS[lang];
  if (!langName) {
    console.error(`Unknown language "${lang}". Available: ${Object.keys(LANGS).join(", ")}`);
    process.exit(1);
  }

  const existing = await sql`
    select status from translations
    where document_id = ${doc.id} and lang = ${lang}
    limit 1
  `;
  if (existing.length > 0 && existing[0].status === "published" && !opts.force) {
    console.log(`[${lang}] already published, use --force to retranslate`);
    return false;
  }

  const srcLines = doc.content_md.split("\n");
  const chunks = chunkLines(srcLines);
  console.log(`[${lang}] source: ${srcLines.length} lines -> ${chunks.length} chunks`);

  const outDir = join(root, "data", "translations", SLUG, lang);
  mkdirSync(outDir, { recursive: true });

  const parts = [];
  const modelsUsed = new Set();
  for (let i = 0; i < chunks.length; i++) {
    const { start, end } = chunks[i];
    const partFile = join(outDir, `part${String(i + 1).padStart(2, "0")}.md`);
    if (existsSync(partFile)) {
      parts.push(readFileSync(partFile, "utf8"));
      console.log(`  [${i + 1}/${chunks.length}] cached (lines ${start + 1}-${end})`);
      continue;
    }
    const chunkText = srcLines.slice(start, end).join("\n");
    const t0 = Date.now();
    const { text, models } = await translateChunk(opts, apiKey, langName, chunkText, `chunk ${i + 1}`);
    writeFileSync(partFile, text);
    parts.push(text);
    models.forEach((m) => modelsUsed.add(m));
    console.log(`  [${i + 1}/${chunks.length}] translated (lines ${start + 1}-${end}, ${Math.round((Date.now() - t0) / 1000)}s)`);
  }

  const fullMd = parts.join("\n\n");

  let title = await translateTitle(opts, apiKey, langName);
  if (!title) title = `${FR_TITLE} (${lang})`;
  console.log(`[${lang}] title: "${title}"`);

  writeFileSync(join(root, "data", "translations", SLUG, `${lang}.md`), fullMd);

  const aiModel = [...modelsUsed].join(",") || opts.models.join(",");
  await sql`
    insert into translations (id, document_id, lang, title, content_md, status, ai_model, ai_prompt_version)
    values (${randomUUID()}, ${doc.id}, ${lang}, ${title}, ${fullMd}, 'published', ${aiModel}, ${PROMPT_VERSION})
    on conflict (document_id, lang) do update set
      title = excluded.title,
      content_md = excluded.content_md,
      status = 'published',
      ai_model = excluded.ai_model,
      ai_prompt_version = excluded.ai_prompt_version,
      updated_at = now()
  `;
  console.log(`[${lang}] saved to DB (published, ${fullMd.length} chars, models: ${aiModel})`);
  return true;
}

async function main() {
  const opts = parseArgs();
  if (opts.langs.length === 0) {
    console.error("Usage: node scripts/translate.mjs --langs en,es,uk [--model ID] [--dry-run]");
    process.exit(1);
  }

  const env = loadEnv();
  const sql = postgres(dbUrl(env), { max: 1 });
  const doc = await fetchDoc(sql);

  const srcLines = doc.content_md.split("\n");
  const chunks = chunkLines(srcLines);

  if (opts.dryRun) {
    console.log(`doc: ${doc.title} | ${srcLines.length} lines | plan:`);
    chunks.forEach((c, i) =>
      console.log(
        `  chunk ${i + 1}: lines ${c.start + 1}-${c.end} (${c.end - c.start} lines)`,
      ),
    );
    console.log(`models: ${opts.models.join(" -> ")}`);
    console.log(`langs: ${opts.langs.join(", ")}`);
    await sql.end();
    return;
  }

  const apiKey = process.env.OPENROUTER_API_KEY || env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error("OPENROUTER_API_KEY not set (env var)");
    process.exit(1);
  }

  for (const lang of opts.langs) {
    await runLang(opts, sql, doc, apiKey, lang);
  }

  await sql.end();
  console.log("done");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
