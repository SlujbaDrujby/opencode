import { readFileSync } from "node:fs";
import postgres from "postgres";

const SLUG = "dep49-rdef-2025";

const PRESETS = {
  gemini: {
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash",
    envKey: "GEMINI_API_KEY",
  },
  openrouter: {
    baseUrl: "https://openrouter.ai/api/v1",
    model: "google/gemini-2.0-flash-exp:free",
    envKey: "OPENROUTER_API_KEY",
  },
  groq: {
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    envKey: "GROQ_API_KEY",
  },
  mistral: {
    baseUrl: "https://api.mistral.ai/v1",
    model: "mistral-small-latest",
    envKey: "MISTRAL_API_KEY",
  },
};

const LANG_NAMES = {
  fr: "French", ru: "Russian", uk: "Ukrainian", ar: "Arabic", fa: "Persian (Dari)",
  ps: "Pashto", tg: "Tigrinya", am: "Amharic", en: "English", tr: "Turkish",
  ka: "Georgian", hy: "Armenian", kk: "Kazakh", ce: "Chechen", es: "Spanish", pt: "Portuguese",
};

const GLOSSARY = {
  ru: [
    ["Conseil départemental", "Совет департамента"],
    ["président du Conseil départemental", "председатель Совета департамента"],
    ["aide sociale à l'enfance (ASE)", "социальная помощь детям (ASE)"],
    ["service départemental de la protection de l'enfance", "департаментская служба защиты детей"],
    ["Maison départementale de la solidarité (MDS)", "Департаментский дом солидарности (MDS)"],
    ["pupilles de l'État", "воспитанники государства"],
    ["assistant familial", "семейный воспитатель (assistant familial)"],
    ["assistant maternel", "няня с лицензией (assistant maternel)"],
    ["Protection maternelle et infantile (PMI)", "Охрана материнства и детства (PMI)"],
    ["quotient familial", "семейный коэффициент (quotient familial)"],
    ["secours exceptionnels", "экстренная разовая помощь"],
  ],
};

function loadEnv() {
  const env = {};
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
  return env;
}

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : dflt;
};
const LANG = opt("lang");
if (!LANG || !LANG_NAMES[LANG]) {
  console.error("usage: node scripts/doc-translate.mjs --lang ru [--limit N] [--batch-size 6] [--dry]");
  process.exit(1);
}
const LIMIT = Number(opt("limit", "0")) || Infinity;
const BATCH_SIZE = Number(opt("batch-size", "6"));
const DRY = args.includes("--dry");
const PROVIDER = opt("provider", env0("LLM_PROVIDER") ?? "gemini");

function env0(name) {
  const line = readFileSync(".env", "utf8")
    .split(/\r?\n/)
    .find((l) => l.startsWith(name + "="));
  return line ? line.slice(name.length + 1).replace(/^"|"$/g, "") : undefined;
}

const preset = PRESETS[PROVIDER];
if (!preset) {
  console.error("unknown provider:", PROVIDER, "| options:", Object.keys(PRESETS).join(", "));
  process.exit(1);
}
const MODEL = opt("model", preset.model);
const API_URL = `${preset.baseUrl}/chat/completions`;
const API_KEY = env0(preset.envKey) ?? process.env[preset.envKey] ?? process.env.LLM_API_KEY;
if (!API_KEY && !DRY) {
  console.error(`${preset.envKey} missing in .env (provider: ${PROVIDER})`);
  process.exit(1);
}
const RPM_DELAY_MS = Math.max(0, Math.ceil(60000 / Number(opt("rpm", "14")) - 1500));

const env = loadEnv();
const sql = postgres(env.DATABASE_URL ?? "postgres://ef@127.0.0.1:5432/enfance_famille", { max: 1 });

const normNums = (s) => {
  const d = s
    .replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c))
    .replace(/[۰-۹]/g, (c) => "۰۱۲۳۴۵۶۷۸۹".indexOf(c));
  return (d.match(/\d+(?:[.,]\d+)*/g) ?? []).sort().join(",");
};
const digitsOk = (fr, tr) => normNums(fr) === normNums(tr);
const hasCJK = (s) => /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/.test(s);
const LATIN_WORD = /[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]*/g;
const ACRONYM_OK = new Set(["ase","pmi","mds","mecs","aed","caf","css","sfbi","rgpd","ue","unicef","onu"]);
const scriptOk = (s, frText) => {
  if (!["ru", "uk"].includes(LANG)) return true;
  const frNorm = frText.toLowerCase().replace(/\u2019/g, "'");
  const latinRuns = s.match(LATIN_WORD) ?? [];
  const bad = latinRuns.filter((t) => {
    const tl = t.toLowerCase().replace(/\u2019/g, "'");
    if (tl.length <= 2) return false;
    if (ACRONYM_OK.has(tl)) return false;
    return !frNorm.includes(tl);
  });
  return bad.length === 0 || bad.length <= Math.ceil(latinRuns.length * 0.15);
};
const markerKind = (x) =>
  /^#{1,6}\s/.test(x) ? "h" : /^- /.test(x) ? "b" : /^\|/.test(x) ? "t" : /^\*\*/.test(x) ? "*" : "p";
const cyrRatio = (s) => {
  const cyr = (s.match(/[\u0400-\u04FF]/g) ?? []).length;
  const letters = (s.match(/[A-Za-zÀ-ÿ\u0400-\u04FF]/g) ?? []).length;
  return letters === 0 ? 1 : cyr / letters;
};

function qaSegment(kind, fr, tr, skipMarker = false) {
  const issues = [];
  if (!tr || !tr.trim()) issues.push("empty");
  else {
    const ratio = tr.length / fr.length;
    if (fr.length > 45 && (ratio < 0.45 || ratio > 2.3)) issues.push("ratio:" + ratio.toFixed(2));
    if (hasCJK(tr)) issues.push("cjk");
    if (!digitsOk(fr, tr)) issues.push("digits");
    if (!skipMarker) {
      const mk = markerKind(fr), mt = markerKind(tr);
      const hard =
        (mk === "h" && mt !== "h") ||
        (mk === "t" && mt !== "t") ||
        (mt === "h" && mk !== "h") ||
        (mt === "t" && mk !== "t");
      if (hard) issues.push("marker");
    }
    const frAcronyms = fr;
    if (!scriptOk(tr, frAcronyms)) issues.push("script");
    if (["ru", "uk"].includes(LANG) && !/<!--|!\[|^https?:/u.test(tr) && cyrRatio(tr) < 0.25)
      issues.push("cyr");
  }
  return issues;
}

const SYSTEM = `You are a professional legal translator. Translate French administrative text about children's and families' rights (départemental règlement "Enfance-Famille") into ${LANG_NAMES[LANG]}.
Rules:
- Translate VERBATIM and COMPLETELY. Never summarize, shorten, merge or skip content.
- Preserve markdown structure exactly: headings (#), list items (- ), tables (| ), bold (**).
- Keep all numbers, amounts (85 €, 100 €), dates, article references (L. 222-5, R. 221-11), acronyms (ASE, PMI, MDS, MECS, AED, CAF, CSS, SFBI) exactly as in the source.
- Translate quoted legal citations fully into ${LANG_NAMES[LANG]}.
- Use this glossary where applicable: ${Object.entries(GLOSSARY[LANG] ?? []).map(([f, t]) => `${f} -> ${t}`).join("; ") || "none"}.
- The text may contain layout artifacts from PDF extraction; translate what is written, do not try to fix it.
Answer ONLY with a JSON object {"t": ["translation of item 1", "translation of item 2", ...]} with EXACTLY the same number of items as the input array, same order.`;

async function translateBatch(items, prevErrors) {
  if (DRY) return items.map((s) => "[DRY] " + s.fr_text);
  const payload = items.map((s, i) => ({ i, kind: s.kind, text: s.fr_text }));
  const userMsg =
    `Translate these ${payload.length} segments to ${LANG_NAMES[LANG]}. ` +
    (prevErrors?.length
      ? `Your previous attempt had problems: ${prevErrors.join("; ")}. Be careful with digits and completeness.\n`
      : "") +
    JSON.stringify({ segments: payload });
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.15,
      max_tokens: 8000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: userMsg },
      ],
    }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  let raw = data.choices?.[0]?.message?.content ?? "{}";
  raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  const parsed = JSON.parse(raw);
  const arr = Array.isArray(parsed) ? parsed : parsed.t ?? parsed.segments ?? parsed.translations;
  if (!Array.isArray(arr) || arr.length !== items.length)
    throw new Error(`bad shape: got ${Array.isArray(arr) ? arr.length : typeof arr}, want ${items.length}`);
  return arr.map((x) => String(x ?? ""));
}

const [doc] = await sql`select id, title from documents where slug = ${SLUG}`;
const frRows = await sql`
  select seq, kind, fr_text, fr_hash from translation_segments
  where document_id = ${doc.id} and lang = 'fr' order by seq`;

await sql`
  insert into translation_segments (document_id, seq, lang, kind, fr_text, fr_hash, status)
  select ${doc.id}, seq, ${LANG}, kind, fr_text, fr_hash, 'missing' from translation_segments
  where document_id = ${doc.id} and lang = 'fr'
  on conflict (document_id, seq, lang) do nothing`;

const pendingRows = await sql`
  select s.seq, s.kind, s.fr_text from translation_segments s
  where s.document_id = ${doc.id} and s.lang = ${LANG}
    and coalesce(s.status,'missing') not in ('verified','published')
  order by s.seq`;
console.log(`segments total: ${frRows.length - 1} (excl. title), pending: ${pendingRows.length}`);

let done = 0, failed = 0;
for (let i = 0; i < pendingRows.length && done + failed < LIMIT; i += BATCH_SIZE) {
  if (i > 0 && RPM_DELAY_MS) await new Promise((r) => setTimeout(r, RPM_DELAY_MS));
  const batch = pendingRows.slice(i, i + BATCH_SIZE);
  let out = null;
  let errs = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      out = await translateBatch(batch, attempt ? errs : null);
      break;
    } catch (e) {
      const msg = String(e.message);
      const isRate = /429|rate/i.test(msg);
      console.log(`  batch@${batch[0].seq} attempt ${attempt + 1} error: ${msg.slice(0, 140)}`);
      await new Promise((r) => setTimeout(r, isRate ? 20000 : 3000 * (attempt + 1)));
    }
  }
  if (!out) {
    for (const b of batch)
      await sql`update translation_segments set status='failed', qa_issues='request', updated_at=now()
        where document_id=${doc.id} and seq=${b.seq} and lang=${LANG}`;
    failed += batch.length;
    continue;
  }
  const updates = [];
  for (let j = 0; j < batch.length; j++) {
    const seg = batch[j];
    const tr = out[j];
    const issues = qaSegment(seg.kind, seg.fr_text, tr, seg.seq === 0);
    const clean = seg.seq === 0 ? tr.trim().replace(/^#\s+/, "") : tr.trim();
    updates.push(
      issues.length === 0
        ? { seq: seg.seq, text: clean, status: "verified", issues: null }
        : { seq: seg.seq, text: clean, status: "failed", issues: issues.join(",") },
    );
  }
  for (const u of updates) {
    await sql`
      update translation_segments
      set text = ${u.text}, status = ${u.status}, qa_issues = ${u.issues},
          ai_model = ${(PROVIDER + ":" + MODEL)}, updated_at = now()
      where document_id = ${doc.id} and seq = ${u.seq} and lang = ${LANG}`;
  }
  const okCount = updates.filter((u) => u.status === "verified").length;
  done += okCount;
  failed += updates.length - okCount;
  console.log(
    `[${Math.min(i + batch.length, pendingRows.length)}/${pendingRows.length}] seq ${batch[0].seq}-${batch[batch.length - 1].seq}: ${okCount}/${updates.length} ok` +
      (okCount < updates.length
        ? ` -> ${updates.filter((u) => u.status === "failed").map((u) => `${u.seq}[${u.issues}]`).join(" | ")}`
        : ""),
  );
}

const stats = await sql`
  select status, count(*)::int as n from translation_segments
  where document_id = ${doc.id} and lang = ${LANG} group by status`;
console.log("stats:", stats);
await sql.end();
