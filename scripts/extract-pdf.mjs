import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { writeFileSync } from "node:fs";

const SRC = "public/documents/DEP49_202507_RDEF.pdf";
const OUT = "data/documents/dep49-rdef-2025.new.md";
const WRITE = process.argv.includes("--write");

const HEADER_Y = 800;
const FOOTER_Y = 72;
const LINE_TOL = 3;
const PARA_GAP = 23;

const norm = (s) => s.toLowerCase().replace(/\u2019/g, "'");
const TERMINAL = /[.!?…:;»]$/;
const CAPS_RE = /^[^a-zà-ÿ]*[A-ZÀ-Ý][^a-zà-ÿ]*$/;

const ANCHOR_RES = [
  /^nature de la prestation\b/,
  /^conditions d'attribution/,
  /^b[ée]n[ée]ficiaires\b/,
  /^proc[ée]dures?\b/,
  /^r[ée]f[ée]rences\b/,
  /^intervenants\b/,
  /^d[ée]finition du principe\b/,
  /^mise en œuvre du contr/i,
  /^objectifs de la proc[ée]dure/,
  /^mise à disposition\b/,
  /^(pour rappel|important)$/i,
  /^à noter\b/,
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
    if (!text) {
      text = s;
    } else {
      const gap = prevEnd === null ? 99 : t.x - prevEnd;
      let sep = " ";
      if (gap <= 1.2) sep = "";
      else if (/^[.,;:!?)\]»%]$/.test(s.trim())) sep = "";
      else if (/[(\[]$/.test(text)) sep = "";
      text += sep + s;
    }
    prevEnd = t.x + t.w;
  }
  return text
    .replace(/[ \t]+/g, " ")
    .trim();
}

function bandLines(items) {
  const bands = [];
  for (const it of [...items].sort((a, b) => b.y - a.y)) {
    const b = bands.find((bb) => Math.abs(bb.y - it.y) <= LINE_TOL);
    if (b) b.list.push(it);
    else bands.push({ y: it.y, list: [it] });
  }
  return bands;
}

function detectStrips(items) {
  const bands = bandLines(items);
  const nb = bands.length;
  if (nb < 6) return [{ x0: 25, x1: 570 }];
  const STEP = 2;
  const from = Math.ceil(47 / STEP);
  const to = Math.floor(548 / STEP);
  const cnt = new Uint16Array(to + 1);
  for (const it of items) {
    const w = it.w ?? it.s.length * it.h * 0.5;
    const a = Math.max(from, Math.floor(it.x / STEP));
    const b = Math.min(to, Math.floor((it.x + w) / STEP));
    for (let px = a; px <= b; px++) cnt[px]++;
  }
  const allow = Math.max(2, Math.round(nb * 0.15));
  const groups = [];
  let gs = null;
  for (let px = from; px <= to; px++) {
    if (cnt[px] <= allow) {
      if (gs === null) gs = px;
    } else if (gs !== null) {
      groups.push([gs, px - 1]);
      gs = null;
    }
  }
  if (gs !== null) groups.push([gs, to]);
  const cuts = groups
    .map(([a, b]) => ({ mid: ((a + b) / 2) * STEP, len: (b - a + 1) * STEP }))
    .filter((g) => g.len >= 6)
    .sort((a, b) => b.len - a.len)
    .slice(0, 3)
    .sort((a, b) => a.mid - b.mid);
  const bounds = [25, ...cuts.map((c) => c.mid), 570];
  const res = [];
  for (let i = 0; i < bounds.length - 1; i++)
    if (bounds[i + 1] - bounds[i] >= 80) res.push({ x0: bounds[i], x1: bounds[i + 1] });
  return res.length ? res : [{ x0: 25, x1: 570 }];
}

function buildStripLines(items, pageNo) {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  let cur = null;
  for (const it of sorted) {
    if (!cur || Math.abs(cur.y - it.y) > LINE_TOL) {
      cur = { page: pageNo, y: it.y, items: [], h: 0 };
      lines.push(cur);
    }
    cur.items.push(it);
    if (it.h > cur.h) cur.h = it.h;
  }
  const out = [];
  for (const ln of lines) {
    ln.items.sort((a, b) => a.x - b.x);
    const text = joinTokens(ln.items);
    if (!text || isHeaderJunk(text)) continue;
    const fontChars = new Map();
    let minX = Infinity;
    let maxX = -Infinity;
    for (const t of ln.items) {
      const w = t.w ?? t.s.length * t.h * 0.5;
      fontChars.set(t.f, (fontChars.get(t.f) ?? 0) + t.s.length);
      if (t.x < minX) minX = t.x;
      if (t.x + w > maxX) maxX = t.x + w;
    }
    out.push({ page: pageNo, y: ln.y, h: ln.h, text, fontChars, minX, maxX, items: ln.items });
  }
  return out;
}

const pdf = await getDocument({
  url: new URL(`../${SRC}`, import.meta.url).href,
  useSystemFonts: true,
}).promise;
console.log("pages:", pdf.numPages);

const pages = [];
for (let p = 1; p <= pdf.numPages; p++) {
  const page = await pdf.getPage(p);
  const { items } = await page.getTextContent();
  const arr = [];
  for (const it of items) {
    if (!it.str.trim()) continue;
    const [, , c, d, e, f] = it.transform;
    const y = f;
    if (y < FOOTER_Y || y > HEADER_Y) continue;
    arr.push({ s: it.str, x: e, y, w: it.width, h: Math.hypot(c, d), f: it.fontName });
  }
  pages.push(arr);
}

const tocPages = new Set();
pages.forEach((items, i) => {
  const bands = bandLines(items);
  if (bands.length < 8) return;
  let endNum = 0;
  for (const b of bands) {
    const t = [...b.list]
      .sort((a, c) => a.x - c.x)
      .map((t) => t.s)
      .join("");
    if (/\.{6,}\s*\d{1,3}\s*$/.test(t)) endNum++;
  }
  if (endNum / bands.length >= 0.3) tocPages.add(i);
});
console.log("toc pages skipped:", [...tocPages].map((i) => i + 1));

const rawLines = [];
const stripHist = {};
pages.forEach((items, pi) => {
  if (tocPages.has(pi) || !items.length) return;
  const bodyItems = items.filter((it) => it.h < 17);
  const bigItems = items.filter((it) => it.h >= 17);
  const strips = detectStrips(bodyItems);
  stripHist[strips.length] = (stripHist[strips.length] ?? 0) + 1;
  const widths = strips.map((s) => s.x1 - s.x0);
  const gridMode = strips.length > 2 || strips.some((s) => s.x1 - s.x0 < 230);

  const pageLines = buildStripLines(bodyItems, pi);
  const stripStreams = strips.map(() => []);
  for (const ln of pageLines) {
    const centers = ln.items.map((t) => {
      const w = t.w ?? t.s.length * t.h * 0.5;
      return t.x + w / 2;
    });
    const idxs = [
      ...new Set(
        centers.map((cx) => {
          let si = strips.findIndex((s) => cx >= s.x0 && cx <= s.x1);
          if (si < 0)
            si = strips.reduce(
              (best, s, i) =>
                Math.abs(cx - (s.x0 + s.x1) / 2) <
                Math.abs(cx - (strips[best].x0 + strips[best].x1) / 2)
                  ? i
                  : best,
              0,
            );
          return si;
        }),
      ),
    ];
    if (idxs.length > 1) {
      stripStreams[idxs[0]].push({
        ...ln,
        strip: idxs[0],
        nStrips: strips.length,
        mode: gridMode ? "grid" : strips.length === 2 ? "col" : "single",
        stripW: Math.round(widths[idxs[0]]),
      });
    } else {
      const si = idxs[0];
      stripStreams[si].push({
        ...ln,
        strip: si,
        nStrips: strips.length,
        mode: gridMode ? "grid" : strips.length === 2 ? "col" : "single",
        stripW: Math.round(widths[si]),
      });
    }
  }
  const bigLines = buildStripLines(bigItems, pi)
    .filter((ln) => !/^\d{1,4}$/.test(ln.text))
    .map((ln) => ({
    ...ln,
    strip: -1,
    nStrips: strips.length,
    mode: "wide",
    stripW: 0,
  }));
  for (const st of stripStreams) st.sort((a, b) => b.y - a.y);

  const streams = [...stripStreams, bigLines].filter((s) => s.length);
  let pageStream;
  if (!bigLines.length) {
    pageStream = stripStreams.flat();
  } else if (streams.length <= 1) {
    pageStream = streams[0] ?? [];
  } else {
    const heads = streams.map((s) => s.shift());
    const merged = [];
    for (;;) {
      let bestIdx = -1;
      for (let i = 0; i < heads.length; i++) {
        if (!heads[i]) continue;
        if (bestIdx < 0 || heads[i].y > heads[bestIdx].y) bestIdx = i;
      }
      if (bestIdx < 0) break;
      merged.push(heads[bestIdx]);
      heads[bestIdx] = streams[bestIdx].shift() ?? null;
    }
    pageStream = merged;
  }
  rawLines.push(...pageStream);
});
console.log("strips/page histogram:", stripHist);

const fontTotals = new Map();
const fontAnchors = new Map();
for (const ln of rawLines) {
  const t = norm(ln.text);
  const anchorHit = t.length <= 70 && ANCHOR_RES.some((r) => r.test(t));
  for (const [f, n] of ln.fontChars) {
    fontTotals.set(f, (fontTotals.get(f) ?? 0) + n);
    if (anchorHit) fontAnchors.set(f, (fontAnchors.get(f) ?? 0) + n);
  }
}
const bodyFont = [...fontTotals.entries()].sort((a, b) => b[1] - a[1])[0][0];
const boldFonts = new Set();
const bodyTotal = fontTotals.get(bodyFont) ?? 1;
for (const [f, n] of [...fontAnchors.entries()].sort((a, b) => b[1] - a[1])) {
  if (f === bodyFont) continue;
  const total = fontTotals.get(f) ?? 0;
  if (n >= 800 && n / Math.max(total, 1) >= 0.1 && total < bodyTotal * 0.35)
    boldFonts.add(f);
}
console.log(
  "body:",
  bodyFont,
  "bold:",
  [...boldFonts].map(
    (f) =>
      `${f}(${Math.round(((fontAnchors.get(f) ?? 0) / fontTotals.get(f)) * 100)}%)`,
  ),
);

function lineIsBold(ln) {
  let boldChars = 0;
  let totalChars = 0;
  for (const [f, n] of ln.fontChars) {
    totalChars += n;
    if (boldFonts.has(f)) boldChars += n;
  }
  return totalChars > 0 && boldChars / totalChars >= 0.85;
}

const blocks = [];
let para = null;
const lastYInStrip = new Map();
const flush = () => {
  if (para) {
    blocks.push(para);
    para = null;
  }
};
for (const ln of rawLines) {
  const key = `${ln.page}:${ln.strip}`;
  const prevInStrip = lastYInStrip.get(key) ?? null;
  const text = ln.text;
  const isHeading = ln.h >= 17;
  const isLabel = !isHeading && (lineIsBold(ln) || CAPS_RE.test(text));
  const isBullet = /^[-•▪]\s/.test(text);

  const contSame =
    para &&
    para.page === ln.page &&
    para.strip === ln.strip &&
    prevInStrip !== null &&
    prevInStrip.y - ln.y <= PARA_GAP &&
    prevInStrip.y - ln.y > -PARA_GAP;

  const contCross =
    para &&
    ln.mode === "col" &&
    para.mode === "col" &&
    ln.nStrips === 2 &&
    ln.page === para.page &&
    ln.strip === para.strip + 1 &&
    para.lastLn &&
    para.lastLn.stripW >= 240 &&
    !lineIsBold(para.lastLn) &&
    !TERMINAL.test(para.text) &&
    /^[a-zà-ÿ(«]/.test(text);

  if (!isHeading && !isLabel && !isBullet && (contSame || contCross)) {
    if (/[a-zà-ÿ]-$/.test(para.text) && /^[a-zà-ÿ]/.test(text)) para.text += text;
    else para.text += " " + text;
    para.lastLn = ln;
    lastYInStrip.set(key, ln);
    continue;
  }
  flush();
  if (isHeading) {
    if (process.env.DEBUG_EXTRACT && /PMI|FAMILLE/i.test(text))
      console.log(`DBG heading p${ln.page} strip${ln.strip} mode=${ln.mode} y=${Math.round(ln.y)} h=${ln.h}: ${text}`);
    blocks.push({
      kind: "heading",
      h: ln.h,
      text,
      page: ln.page,
      strip: ln.strip,
      y: ln.y,
    });
  } else if (isLabel) {
    blocks.push({ kind: "label", text, page: ln.page });
  } else if (/^[a-zà-ÿ]\)\s/.test(text) && !/[.]$/.test(text)) {
    blocks.push({
      kind: "heading",
      h: ln.h,
      text,
      page: ln.page,
      strip: ln.strip,
      y: ln.y,
    });
  } else if (isBullet) {
    blocks.push({ kind: "bullet", text, page: ln.page });
  } else {
    para = { kind: "para", text, page: ln.page, strip: ln.strip, y: ln.y, lastLn: ln };
  }
  lastYInStrip.set(key, ln);
}
flush();

for (let i = 1; i < blocks.length; i++) {
  const b = blocks[i];
  const p = blocks[i - 1];
  if (
    b.kind === "heading" &&
    p.kind === "heading" &&
    p.page === b.page &&
    Math.abs(p.y - b.y) <= 60
  ) {
    p.text += " " + b.text;
    p.h = Math.max(p.h, b.h);
    p.y = b.y;
    blocks.splice(i, 1);
    i--;
  }
}
for (const b of blocks) delete b.lastLn;

for (let i = 1; i < blocks.length; i++) {
  const b = blocks[i];
  const p = blocks[i - 1];
  if (
    p.kind === "heading" &&
    b.kind === "para" &&
    /^[a-zà-ÿ]/.test(b.text) &&
    b.text.length <= 90 &&
    b.y !== undefined &&
    p.y !== undefined &&
    Math.abs(p.y - b.y) <= 60
  ) {
    const head = norm(p.text);
    const subWords = norm(b.text).split(/\s+/).slice(0, 3).join(" ");
    if (!head.includes(subWords)) {
      p.text += " " + b.text;
      blocks.splice(i, 1);
      i--;
    }
  }
}

const cleanDots = (t) => t.replace(/\.{8,}/g, " …");

const mdBlocks = blocks.map((b) => {
  if (b.kind === "heading") {
    if (/^[IVX]+\s*[-–—]/.test(b.text)) return `## ${cleanDots(b.text)}`;
    if (/^[A-Z]\s*[-–—]/.test(b.text)) return `### ${cleanDots(b.text)}`;
    if (/^[a-zà-ÿ]\)\s/.test(b.text)) return `#### ${cleanDots(b.text)}`;
    if (b.h >= 26) return `# ${cleanDots(b.text)}`;
    return `## ${cleanDots(b.text)}`;
  }
  if (b.kind === "label") return `**${cleanDots(b.text)}**`;
  if (b.kind === "bullet") return `- ${cleanDots(b.text.replace(/^[-•▪]\s*/, ""))}`;
  return cleanDots(b.text);
});

const titleIdx = mdBlocks.findIndex(
  (b) => typeof b === "string" && /^# Règlement départemental/.test(b),
);
const finalBlocks = titleIdx > 0 ? mdBlocks.slice(titleIdx) : mdBlocks;
if (titleIdx > 0) console.log(`dropped ${titleIdx} cover blocks before title`);

const counts = {};
for (const b of blocks) counts[b.kind] = (counts[b.kind] ?? 0) + 1;
console.log("blocks:", counts, "| md lines:", finalBlocks.length);

if (WRITE) {
  writeFileSync(OUT, finalBlocks.join("\n\n") + "\n", "utf8");
  console.log("written:", OUT);
}

const show = (title, idx) => {
  console.log(`\n===== ${title} =====`);
  for (const b of finalBlocks.slice(idx, idx + 14))
    console.log("•", String(b).slice(0, 110));
};
show("HEAD", 0);
const pmiIdx = mdBlocks.findIndex((b) => /SERVICE PMI/i.test(b));
show("PMI SECTION", Math.max(0, pmiIdx - 3));
const agrIdx = mdBlocks.findIndex((b) => /50 ans maximum/i.test(b));
show("AGREMENT", Math.max(0, agrIdx - 6));
