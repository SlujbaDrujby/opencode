import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { writeFileSync } from "node:fs";

const SRC = "public/documents/DEP49_202507_RDEF.pdf";
const OUT = "data/documents/dep49-rdef-2025.new.md";
const WRITE = process.argv.includes("--write");

const HEADER_Y = 800;
const FOOTER_Y = 72;
const LINE_TOL = 3;
const COL_RESET = 40;

const norm = (s) => s.toLowerCase().replace(/\u2019/g, "'");
const CAPS_RE = /^[^a-zà-ÿ]*[A-ZÀ-Ý][^a-zà-ÿ]*$/;
const TERMINAL = /[.!?…:;»]$/;

const ANCHOR_RES = [
  /^nature de la prestation\b/,
  /^conditions d'attribution/,
  /^b[ée]n[ée]ficiaires\b/,
  /^proc[ée]dures?\b/,
  /^r[ée]f[ée]rences\b/,
  /^intervenants\b/,
  /^(pour rappel|important|à noter)$/i,
];

function isHeaderJunk(text) {
  const toks = norm(text).split(/\s+/).filter(Boolean);
  return (
    toks.length >= 2 &&
    toks.every((t) => /^[-–—.]$/.test(t) || /^[A-Z]$/.test(t) || /^\d{1,2}$/.test(t)) &&
    toks.some((t) => /^[-–—]$/.test(t))
  );
}

function joinTokens(items) {
  let text = "";
  let prevEnd = null;
  for (const t of items) {
    const s = t.s;
    if (!text) text = s;
    else {
      const gap = prevEnd === null ? 99 : t.x - prevEnd;
      let sep = " ";
      if (gap <= 1.2) sep = "";
      else if (/^[.,;:!?)\]»%]$/.test(s.trim())) sep = "";
      else if (/[(\[]$/.test(text)) sep = "";
      text += sep + s;
    }
    prevEnd = t.x + t.w;
  }
  return text.replace(/[ \t]+/g, " ").trim();
}

const NUM_CELL_RE = /^[\d\s.,%€]+$/;
const rowCells = (items) => {
  const cells = [];
  let cur = [];
  for (const it of items) {
    if (!it.s.trim()) {
      if (cur.length) { cells.push(cur); cur = []; }
    } else cur.push(it);
  }
  if (cur.length) cells.push(cur);
  return cells.map((c) => joinTokens(c));
};
const isTableRow = (ln) => {
  const ne = ln.items.filter((it) => it.s.trim());
  return ne.length >= 3 && ne.every((it) => NUM_CELL_RE.test(it.s.trim()));
};

const pdf = await getDocument({
  url: new URL(`../${SRC}`, import.meta.url).href,
  useSystemFonts: true,
}).promise;
console.log("pages:", pdf.numPages);

const tocPages = new Set();
{
  const perPage = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const { items } = await (await pdf.getPage(p)).getTextContent();
    const arr = [];
    for (const it of items) {
      if (!it.str.trim()) continue;
      const y = it.transform[5];
      if (y < FOOTER_Y || y > HEADER_Y) continue;
      arr.push({ s: it.str, x: it.transform[4], y, w: it.width ?? 0, h: Math.hypot(it.transform[2], it.transform[3]) });
    }
    perPage.push(arr);
  }
  perPage.forEach((items, i) => {
    const bands = [];
    for (const it of [...items].sort((a, b) => b.y - a.y)) {
      const b = bands.find((bb) => Math.abs(bb.y - it.y) <= LINE_TOL);
      if (b) b.list.push(it);
      else bands.push({ y: it.y, list: [it] });
    }
    if (bands.length < 8) return;
    let endNum = 0;
    for (const b of bands) {
      const t = [...b.list].sort((a, c) => a.x - c.x).map((t) => t.s).join("");
      if (/\.{6,}\s*\d{1,3}\s*$/.test(t)) endNum++;
    }
    if (endNum / bands.length >= 0.3) tocPages.add(i);
  });
}
console.log("toc pages skipped:", [...tocPages].map((i) => i + 1));

function columnMidX(items) {
  const real = items.filter((i) => i.s.trim());
  const xs = real.map((i) => i.x);
  if (!xs.length) return null;
  const maxX = Math.max(...items.map((i) => i.x + i.w));
  if (maxX <= 0) return null;
  const NB = 48;
  const hist = new Array(NB).fill(0);
  for (const it of real) {
    const b = Math.min(NB - 1, Math.max(0, Math.floor((it.x / maxX) * NB)));
    hist[b]++;
  }
  const lo = Math.floor(NB * 0.12);
  const hi = Math.floor(NB * 0.88);
  let bestLen = 0;
  let bestStart = -1;
  let run = 0;
  let runStart = -1;
  for (let b = lo; b <= hi; b++) {
    if (hist[b] === 0) {
      if (run === 0) runStart = b;
      run++;
      if (run > bestLen) {
        bestLen = run;
        bestStart = runStart;
      }
    } else run = 0;
  }
  if (bestLen === 0) return null;
  const midB = bestStart + Math.floor(bestLen / 2);
  const midX = (midB / NB) * maxX;
  let leftW = 0;
  let rightW = 0;
  for (let b = 0; b < NB; b++) {
    if (b < midB) leftW += hist[b];
    else rightW += hist[b];
  }
  const gapW = (bestLen / NB) * maxX;
  if (gapW >= 8 && leftW >= 8 && rightW >= 40) return midX;
  return null;
}

const rawLines = [];
for (let p = 1; p <= pdf.numPages; p++) {
  if (tocPages.has(p - 1)) continue;
  const { items } = await (await pdf.getPage(p)).getTextContent();
  const arr = [];
  for (const it of items) {
    const y = it.transform[5];
    if (!it.str.trim()) {
      if (y >= FOOTER_Y && y <= HEADER_Y)
        arr.push({ s: "", x: it.transform[4], y, w: 0, h: 0, f: "" });
      continue;
    }
    if (y < FOOTER_Y || y > HEADER_Y) continue;
    arr.push({ s: it.str, x: it.transform[4], y, w: it.width ?? it.str.length * 4, h: Math.hypot(it.transform[2], it.transform[3]), f: it.fontName });
  }

  const midX = columnMidX(arr);
  const chunks = midX == null ? [arr] : [arr.filter((i) => i.x < midX), arr.filter((i) => i.x >= midX)];
  const orderedChunks = chunks.length === 1 ? chunks : chunks;

  for (const chunk of orderedChunks) {
    let cur = null;
    const lines = [];
    for (const it of chunk) {
      if (!cur || Math.abs(cur.y - it.y) > LINE_TOL) {
        cur = { page: p, y: it.y, h: 0, items: [], fontChars: new Map() };
        lines.push(cur);
      }
      cur.items.push(it);
      if (it.h > cur.h) cur.h = it.h;
      if (it.s.trim()) cur.fontChars.set(it.f, (cur.fontChars.get(it.f) ?? 0) + it.s.length);
    }

    const out = [];
    for (const ln of lines) {
      ln.items.sort((a, b) => a.x - b.x);
      const text = joinTokens(ln.items.filter((i) => i.s.trim()));
      if (!text || isHeaderJunk(text) || /^\d{1,4}$/.test(text)) continue;
      ln.text = text;
      out.push(ln);
    }
    out.sort((a, b) => b.y - a.y);
    rawLines.push(...out);
  }
}
console.log("lines:", rawLines.length);

const fontTotals = new Map();
const fontAnchors = new Map();
for (const ln of rawLines) {
  const anchorHit = ln.text.length <= 70 && ANCHOR_RES.some((r) => r.test(norm(ln.text)));
  for (const [f, n] of ln.fontChars) {
    fontTotals.set(f, (fontTotals.get(f) ?? 0) + n);
    if (anchorHit) fontAnchors.set(f, (fontAnchors.get(f) ?? 0) + n);
  }
}
const bodyFont = [...fontTotals.entries()].sort((a, b) => b[1] - a[1])[0][0];
const bodyTotal = fontTotals.get(bodyFont) ?? 1;
const boldFonts = new Set();
for (const [f, n] of [...fontAnchors.entries()].sort((a, b) => b[1] - a[1])) {
  if (f === bodyFont) continue;
  const total = fontTotals.get(f) ?? 0;
  if (n >= 800 && n / Math.max(total, 1) >= 0.1 && total < bodyTotal * 0.35) boldFonts.add(f);
}
console.log("body:", bodyFont, "bold:", [...boldFonts].join(","));

const lineIsBold = (ln) => {
  let boldChars = 0, totalChars = 0;
  for (const [f, n] of ln.fontChars) {
    totalChars += n;
    if (boldFonts.has(f)) boldChars += n;
  }
  return totalChars > 0 && boldChars / totalChars >= 0.85;
};

const LABEL_SPLIT_RE =
  /^(nature de la prestation|conditions d'attribution particulières|conditions d'attribution|conditions de mise en œuvre|b[ée]n[ée]ficiaires|proc[ée]dures?|textes de r[ée]f[ée]rence|r[ée]f[ée]rences|intervenants|d[ée]marche|d[ée]finition du principe|mise en œuvre du contrat|objectifs de la proc[ée]dure|mise à disposition|pour rappel|important|à noter)\b\s*[:\-–]?\s*(.+)$/is;

const blocks = [];
let para = null;
let prevLine = null;
const flush = () => { if (para) { blocks.push(para); para = null; } };

for (const ln of rawLines) {
  let text = ln.text;
  const isHeading = ln.h >= 17 || /^Titre\s+[IVXCivxc]\w*\s*[-–—:]/i.test(text);
  const isLabel = !isHeading && (lineIsBold(ln) || CAPS_RE.test(text));
  const isBullet = /^[-•▪–]\s/.test(text);
  const isStep = /^\d{1,2}[.)]\s/.test(text);
  const bareText = isBullet ? text.replace(/^[-•▪–]\s*/, "") : text;

  const split = !isHeading && !isBullet ? text.match(LABEL_SPLIT_RE) : null;
  if (split && split[2].length > 40) {
    flush();
    blocks.push({ kind: "label", text: split[1][0].toUpperCase() + split[1].slice(1), page: ln.page, y: ln.y });
    para = { kind: "para", text: split[2], page: ln.page, y: ln.y };
    prevLine = ln;
    continue;
  }

  let contSame = false;
  if (para && prevLine && prevLine.page === ln.page) {
    const dy = prevLine.y - ln.y;
    const tinyLabel = isLabel && text.length < 40 && !CAPS_RE.test(text);
    contSame =
      dy >= -COL_RESET && dy <= 26 && !isStep &&
      ((!TERMINAL.test(para.text) && (!isHeading && (!isLabel || tinyLabel)) &&
        !isTableRow(prevLine) && !isTableRow(ln)) ||
        (tinyLabel && !TERMINAL.test(para.text)));
  }

  if ((isBullet || (!isHeading && !isLabel)) && contSame) {
    if (/[a-zà-ÿ]-$/.test(para.text) && /^[a-zà-ÿ]/.test(bareText)) para.text += bareText;
    else para.text += " " + bareText;
    prevLine = ln;
    continue;
  }
  flush();
  if (isTableRow(ln)) blocks.push({ kind: "tablerow", items: ln.items, page: ln.page, y: ln.y });
  else if (isHeading) blocks.push({ kind: "heading", h: ln.h, text, page: ln.page, y: ln.y });
  else if (isLabel) blocks.push({ kind: "label", text, page: ln.page, y: ln.y });
  else if (/^[a-zà-ÿ]\)\s/.test(text) && !/[.]$/.test(text))
    blocks.push({ kind: "heading", h: ln.h, text, page: ln.page, y: ln.y });
  else if (isBullet) para = { kind: "bullet", text: bareText, page: ln.page, y: ln.y };
  else para = { kind: "para", text, page: ln.page, y: ln.y };
  prevLine = ln;
}
flush();

for (let i = 1; i < blocks.length; i++) {
  const b = blocks[i];
  const p = blocks[i - 1];
  if (p.kind !== "label" || b.kind !== "label") continue;
  if (TERMINAL.test(p.text)) continue;
  if (b.text.length > 48) continue;
  if (ANCHOR_RES.some((r) => r.test(norm(b.text)))) continue;
  if (!/^[a-zà-ÿ(«]/.test(b.text)) continue;
  if (p.page !== b.page && p.page !== b.page - 1) continue;
  if (Math.abs(p.y - b.y) > 80) continue;
  p.text += " " + b.text;
  blocks.splice(i, 1);
  i--;
}

for (let i = 0; i < blocks.length; i++) {
  const b = blocks[i];
  if (b.kind !== "label") continue;
  const t = b.text;
  if (t.length < 44 || !/^[A-ZÀ-Ý]/.test(t)) continue;
  if (/\d{4}/.test(t)) continue;
  const p = blocks[i - 1];
  if (p && p.kind === "label" && /réf|textes/i.test(p.text)) continue;
  b.kind = "heading";
  b.h4 = true;
  b.h = 16;
}
for (let i = 1; i < blocks.length; i++) {
  const b = blocks[i], p = blocks[i - 1];
  const capsFrag =
    b.kind === "heading" &&
    b.text.length <= 40 &&
    !/^[IVXA-Z]\s*[-–—]/.test(b.text) &&
    b.text === b.text.replace(/[^A-Za-zÀ-ÿ\s'’]/g, "").toUpperCase() &&
    /[A-Z]/.test(b.text);
  if (
    b.kind === "heading" && p.kind === "heading" &&
    !b.h4 && !p.h4 &&
    (p.page === b.page || p.page === b.page - 1) &&
    (Math.abs(p.y - b.y) <= 60 || capsFrag)
  ) {
    p.text += " " + b.text;
    p.h = Math.max(p.h, b.h);
    blocks.splice(i, 1);
    i--;
  }
}

for (let i = 0; i < blocks.length; i++) {
  if (blocks[i].kind !== "tablerow") continue;
  const start = i;
  const rows = [];
  while (i < blocks.length && blocks[i].kind === "tablerow") {
    rows.push(rowCells(blocks[i].items));
    i++;
  }
  const maxCols = Math.max(...rows.map((r) => r.length));
  const pad = (r) => {
    while (r.length < maxCols) r.push("");
    return r;
  };
  let md;
  if (maxCols < 2) md = rows.map((r) => r.join(" ")).join("\n");
  else {
    md = rows.map((r) => "| " + pad(r).join(" | ") + " |").join("\n");
    if (rows.length > 1) {
      const sep = "\n|" + " --- |".repeat(maxCols);
      const nl = md.indexOf("\n");
      md = md.slice(0, nl) + sep + md.slice(nl);
    }
  }
  blocks.splice(start, i - start, { kind: "raw", text: md });
  i = start;
}

for (let i = 1; i < blocks.length; i++) {
  const b = blocks[i];
  const p = blocks[i - 1];
  if (
    p.kind === "heading" &&
    /^[a-zà-ÿ]\)\s/.test(p.text) &&
    !TERMINAL.test(p.text) &&
    (b.kind === "para" || b.kind === "label") &&
    b.text.length < 55 &&
    !/[:.]$/.test(b.text) &&
    (/^[a-zà-ÿ(]/.test(b.text.replace(/\*\*/g, "")) || b.text.split(/\s+/).length <= 2)
  ) {
    p.text += " " + b.text.replace(/\*\*/g, "");
    blocks.splice(i, 1);
    i--;
  }
}

const cleanDots = (t) => t.replace(/\.{8,}/g, " …");
const mdBlocks = blocks.map((b) => {
  if (b.kind === "raw") return b.text;
  if (b.kind === "heading") {
    if (b.h4) return `#### ${cleanDots(b.text)}`;
    if (/^[IVX]+\s*[-–—]/.test(b.text)) return `## ${cleanDots(b.text)}`;
    if (/^[A-Z]\s*[-–—]/.test(b.text)) return `### ${cleanDots(b.text)}`;
    if (/^[a-zà-ÿ]\)\s/.test(b.text)) return `#### ${cleanDots(b.text)}`;
    if (b.h >= 26) return `# ${cleanDots(b.text)}`;
    return `### ${cleanDots(b.text)}`;
  }
  if (b.kind === "label") return `**${cleanDots(b.text)}**`;
  if (b.kind === "bullet") return `- ${cleanDots(b.text.replace(/^[-•▪–]\s*/, ""))}`;
  return cleanDots(b.text);
});

const titleIdx = mdBlocks.findIndex((b) => typeof b === "string" && /^#+ Règlement départemental/i.test(b));
const finalBlocks = titleIdx > 0 ? mdBlocks.slice(titleIdx) : mdBlocks;
if (titleIdx > 0) console.log(`dropped ${titleIdx} cover blocks before title`);

const counts = {};
for (const b of blocks) counts[b.kind] = (counts[b.kind] ?? 0) + 1;
console.log("blocks:", counts, "| md lines:", finalBlocks.length);
if (process.env.DEBUG_HEADINGS)
  for (const [i, b] of blocks.entries())
    if (b.kind === "heading") console.log(`H#${i} p${b.page} h=${Math.round(b.h)}: ${String(b.text).slice(0, 80)}`);

if (WRITE) {
  writeFileSync(OUT, finalBlocks.join("\n\n") + "\n", "utf8");
  console.log("written:", OUT);
}

const show = (title, re, ctx = 3) => {
  const idx = finalBlocks.findIndex((b) => typeof b === "string" && re.test(b));
  console.log(`\n===== ${title} =====`);
  if (idx < 0) console.log("NOT FOUND");
  else for (const b of finalBlocks.slice(idx, idx + ctx)) console.log("•", String(b).slice(0, 130).replace(/\n/g, " ⏎ "));
};
show("HEAD", /^#/, 6);
show("EXIGENCE", /exigence d.intervenir/);
show("SECOURS", /secours exceptionnels/i, 4);
show("QUOTIENT", /840/, 4);
