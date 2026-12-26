"use client";

import { useEffect, useRef, useState } from "react";
import {
  DOC_CONTENT_COLORS,
  DOC_LINE_COLORS,
  BOX_VARS_STORAGE_KEY,
  LINE_VARS_STORAGE_KEY,
  type DocBoxColor,
} from "@/lib/site-config";
import {
  saveColorDefaults,
  saveLineColorDefaults,
  type LineColorsInput,
} from "@/server/doc-admin-actions";

type RowKey = keyof typeof DOC_CONTENT_COLORS;
type LineKey = keyof typeof DOC_LINE_COLORS;

type SyncState = "idle" | "saving" | "saved" | "error";

const VAR_NAME: Record<RowKey, string> = {
  frameLight: "--ef-box-frame-l",
  frameDark: "--ef-box-frame-d",
  bgLight: "--ef-box-bg-l",
  bgDark: "--ef-box-bg-d",
};

const LABEL: Record<RowKey, string> = {
  frameLight: "Frame · light",
  frameDark: "Frame · dark",
  bgLight: "Background · light",
  bgDark: "Background · dark",
};

const LINE_VAR_NAME: Record<LineKey, string> = {
  level2: "--ef-line-2",
  level3: "--ef-line-3",
  level4: "--ef-line-4",
  level5: "--ef-line-5",
  level6: "--ef-line-6",
};

const LINE_LABEL: Record<LineKey, string> = {
  level2: "Line · blue",
  level3: "Line · green",
  level4: "Line · orange",
  level5: "Line · rose",
  level6: "Line · amber",
};

const expandHex = (hex: string): string => {
  const h = hex.replace(/^#/, "");
  return h.length === 3 ? [...h].map((c) => c + c).join("") : h;
};

const rgbaFrom = (c: DocBoxColor): string => {
  const n = parseInt(expandHex(c.hex), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${c.alpha})`;
};

const rgbFrom = (hex: string): [number, number, number] => {
  const n = parseInt(expandHex(hex), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

function hexToHsl(hex: string): [number, number, number] {
  const [r0, g0, b0] = rgbFrom(hex);
  const r = r0 / 255;
  const g = g0 / 255;
  const b = b0 / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, Math.round(l * 100)];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = 0;
  if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.min(100, Math.max(0, s)) / 100;
  const ln = Math.min(100, Math.max(0, l)) / 100;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number): string => {
    const k = (n + hn / 30) % 12;
    const c = ln - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

const defaultsBox = (): Record<RowKey, DocBoxColor> => ({ ...DOC_CONTENT_COLORS });
const defaultsLine = (): Record<LineKey, DocBoxColor> => ({ ...DOC_LINE_COLORS });

const loadStored = <K extends string>(
  key: string,
  fallback: Record<K, DocBoxColor>,
): Record<K, DocBoxColor> => {
  const next = { ...fallback };
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Record<K, DocBoxColor>>;
        for (const k of Object.keys(next) as K[]) {
          const v = parsed[k];
          if (v && typeof v.hex === "string" && typeof v.alpha === "number") {
            next[k] = { hex: v.hex, alpha: v.alpha };
          }
        }
      }
    } catch {
      // ignore corrupt state
    }
  }
  return next;
};

const setVar = (name: string, value: string) => {
  document.documentElement.style.setProperty(name, value);
};

export function ColorTuner() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Record<RowKey, DocBoxColor>>(() =>
    loadStored(BOX_VARS_STORAGE_KEY, defaultsBox()),
  );
  const [lines, setLines] = useState<Record<LineKey, DocBoxColor>>(() =>
    loadStored(LINE_VARS_STORAGE_KEY, defaultsLine()),
  );
  const [editing, setEditing] = useState<LineKey | null>(null);
  const [copied, setCopied] = useState(false);
  const [syncBox, setSyncBox] = useState<SyncState>("idle");
  const [syncLine, setSyncLine] = useState<SyncState>("idle");
  const boxTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const storedBox = loadStored(BOX_VARS_STORAGE_KEY, defaultsBox());
    for (const k of Object.keys(storedBox) as RowKey[]) {
      setVar(VAR_NAME[k], rgbaFrom(storedBox[k]));
    }
    const storedLine = loadStored(LINE_VARS_STORAGE_KEY, defaultsLine());
    for (const k of Object.keys(storedLine) as LineKey[]) {
      setVar(LINE_VAR_NAME[k], rgbaFrom(storedLine[k]));
    }
  }, []);

  useEffect(
    () => () => {
      if (boxTimer.current) clearTimeout(boxTimer.current);
      if (lineTimer.current) clearTimeout(lineTimer.current);
    },
    [],
  );

  const update = (key: RowKey, patch: Partial<DocBoxColor>) => {
    const next = { ...rows, [key]: { ...rows[key], ...patch } };
    setRows(next);
    window.localStorage.setItem(BOX_VARS_STORAGE_KEY, JSON.stringify(next));
    setVar(VAR_NAME[key], rgbaFrom(next[key]));
    setSyncBox("saving");
    if (boxTimer.current) clearTimeout(boxTimer.current);
    boxTimer.current = setTimeout(async () => {
      const res = await saveColorDefaults(next);
      setSyncBox(res.ok ? "saved" : "error");
      if (res.ok) setTimeout(() => setSyncBox("idle"), 2000);
    }, 600);
  };

  const updateLine = (key: LineKey, patch: Partial<DocBoxColor>) => {
    const next = { ...lines, [key]: { ...lines[key], ...patch } };
    setLines(next);
    window.localStorage.setItem(LINE_VARS_STORAGE_KEY, JSON.stringify(next));
    setVar(LINE_VAR_NAME[key], rgbaFrom(next[key]));
    setSyncLine("saving");
    if (lineTimer.current) clearTimeout(lineTimer.current);
    lineTimer.current = setTimeout(async () => {
      const res = await saveLineColorDefaults(next as LineColorsInput);
      setSyncLine(res.ok ? "saved" : "error");
      if (res.ok) setTimeout(() => setSyncLine("idle"), 2000);
    }, 600);
  };

  const reset = () => {
    const nextBox = defaultsBox();
    const nextLine = defaultsLine();
    setRows(nextBox);
    setLines(nextLine);
    setEditing(null);
    window.localStorage.removeItem(BOX_VARS_STORAGE_KEY);
    window.localStorage.removeItem(LINE_VARS_STORAGE_KEY);
    for (const k of Object.keys(nextBox) as RowKey[]) {
      setVar(VAR_NAME[k], rgbaFrom(nextBox[k]));
    }
    for (const k of Object.keys(nextLine) as LineKey[]) {
      setVar(LINE_VAR_NAME[k], rgbaFrom(nextLine[k]));
    }
    setCopied(false);
    setSyncBox("saving");
    setSyncLine("saving");
    if (boxTimer.current) clearTimeout(boxTimer.current);
    if (lineTimer.current) clearTimeout(lineTimer.current);
    boxTimer.current = setTimeout(async () => {
      const res = await saveColorDefaults(nextBox);
      setSyncBox(res.ok ? "saved" : "error");
      if (res.ok) setTimeout(() => setSyncBox("idle"), 2000);
    }, 600);
    lineTimer.current = setTimeout(async () => {
      const res = await saveLineColorDefaults(nextLine as LineColorsInput);
      setSyncLine(res.ok ? "saved" : "error");
      if (res.ok) setTimeout(() => setSyncLine("idle"), 2000);
    }, 600);
  };

  const copy = async () => {
    const boxLines = (Object.keys(rows) as RowKey[])
      .map((k) => `  ${k}: { hex: "${rows[k].hex}", alpha: ${rows[k].alpha} },`)
      .join("\n");
    const lineLines = (Object.keys(lines) as LineKey[])
      .map(
        (k) => `  ${k}: { hex: "${lines[k].hex}", alpha: ${lines[k].alpha} },`,
      )
      .join("\n");
    const snippet = `export const DOC_CONTENT_COLORS = {\n${boxLines}\n} as const;\n\nexport const DOC_LINE_COLORS = {\n${lineLines}\n} as const;`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const syncText = (() => {
    if (syncBox === "saving" || syncLine === "saving") return "saving…";
    if (syncBox === "error" || syncLine === "error")
      return "error — write blocked (server deploy?)";
    if (syncBox === "saved" || syncLine === "saved")
      return "saved to site-config.ts";
    return "auto";
  })();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Color tuner"
        aria-label="Color tuner"
        className="fixed bottom-4 inset-inline-end-4 z-[90] size-10 cursor-pointer rounded-full border border-zinc-300 bg-white/95 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950/95 dark:hover:bg-zinc-900"
      >
        <svg
          viewBox="0 0 24 24"
          className="mx-auto size-5 text-zinc-600 dark:text-zinc-300"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 3a9 9 0 0 0 0 18h1.5a1.5 1.5 0 0 0 1.1-2.5 1.5 1.5 0 0 1 1.1-2.5H17a4 4 0 0 0 4-4A9 9 0 0 0 12 3ZM7 12.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm2-4.5A1.5 1.5 0 1 1 10.5 9 1.5 1.5 0 0 1 9 8Zm4-1A1.5 1.5 0 1 1 14.5 7 1.5 1.5 0 0 1 13 7Zm4 2.5a1.5 1.5 0 1 1 1.5 1.5 1.5 1.5 0 0 1-1.5-1.5Z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 inset-inline-end-4 z-[90] max-h-[calc(100vh-2rem)] w-80 overflow-y-auto rounded-md border border-zinc-200 bg-white/95 p-3 text-xs text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/95 dark:text-zinc-300">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-semibold uppercase tracking-wide text-zinc-500">
          Doc box colors
        </span>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setEditing(null);
          }}
          title="Close"
          aria-label="Close color tuner"
          className="cursor-pointer rounded px-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
        >
          ✕
        </button>
      </div>

      <div className="space-y-2">
        {(Object.keys(rows) as RowKey[]).map((key) => {
          const row = rows[key];
          return (
            <div key={key} className="flex items-center gap-2">
              <label className="w-32 shrink-0 text-zinc-500">{LABEL[key]}</label>
              <input
                type="color"
                value={row.hex}
                onChange={(e) => update(key, { hex: e.target.value })}
                aria-label={`${LABEL[key]} color`}
                className="size-7 shrink-0 cursor-pointer rounded border border-zinc-300 bg-transparent p-0.5 dark:border-zinc-700"
              />
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(row.alpha * 100)}
                onChange={(e) => update(key, { alpha: Number(e.target.value) / 100 })}
                aria-label={`${LABEL[key]} opacity`}
                className="min-w-0 flex-1 cursor-pointer accent-sky-600"
              />
              <span className="w-9 shrink-0 text-end tabular-nums text-zinc-400">
                {Math.round(row.alpha * 100)}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 border-t border-zinc-200 pt-2 dark:border-zinc-800">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            Doc line colors
          </span>
          <span className="text-[10px] text-zinc-400">open full editor</span>
        </div>
        <div className="space-y-1.5">
          {(Object.keys(lines) as LineKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setEditing(editing === key ? null : key)}
              title="Open color editor"
              className={`flex w-full cursor-pointer items-center gap-2 rounded border px-2 py-1.5 text-start transition-colors ${
                editing === key
                  ? "border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/60"
                  : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              }`}
            >
              <span
                className="size-4 shrink-0 rounded-full border border-zinc-300 dark:border-zinc-600"
                style={{ background: rgbaFrom(lines[key]) }}
              />
              <span className="flex-1 text-zinc-600 dark:text-zinc-300">
                {LINE_LABEL[key]}
              </span>
              <span className="font-mono text-[10px] text-zinc-400">
                {lines[key].hex}
              </span>
              <span className="text-zinc-400">{editing === key ? "▾" : "▸"}</span>
            </button>
          ))}
        </div>

        {editing && (
          <LineColorEditor
            label={LINE_LABEL[editing]}
            hex={lines[editing].hex}
            alpha={lines[editing].alpha}
            onChange={(hex) => updateLine(editing, { hex })}
            onAlphaChange={(alpha) => updateLine(editing, { alpha })}
            onClose={() => setEditing(null)}
          />
        )}
      </div>

      <div className="mt-3 border-t border-zinc-200 pt-2 dark:border-zinc-800">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-400">
          <span>Default code sync</span>
          <span>{syncText}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="w-full cursor-pointer rounded border border-zinc-300 px-2 py-1 text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          {copied ? "Copied — paste into site-config.ts" : "Copy config"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="mt-1.5 w-full cursor-pointer rounded px-2 py-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-900 dark:hover:text-zinc-300"
        >
          Reset to defaults
        </button>
      </div>
    </div>
  );
}

function LineColorEditor({
  label,
  hex,
  alpha,
  onChange,
  onAlphaChange,
  onClose,
}: {
  label: string;
  hex: string;
  alpha: number;
  onChange: (hex: string) => void;
  onAlphaChange: (alpha: number) => void;
  onClose: () => void;
}) {
  const [h, s, l] = hexToHsl(hex);
  const current = hslToHex(h, s, l);

  const hueRamp =
    "linear-gradient(to right,#f00 0%,#ff0 17%,#0f0 33%,#0ff 50%,#00f 67%,#f0f 83%,#f00 100%)";
  const satRamp = `linear-gradient(to right, hsl(${h},0%,${l}%), hsl(${h},100%,${l}%))`;
  const litRamp = `linear-gradient(to right, #000, hsl(${h},${s}%,50%), #fff)`;

  const onHexInput = (raw: string) => {
    let v = raw.trim();
    if (/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(v)) v = `#${v}`;
    if (/^#[0-9a-fA-F]{3}$|^#[0-9a-fA-F]{6}$/.test(v)) onChange(v.toLowerCase());
  };

  return (
    <div className="mt-2 rounded border border-zinc-300 bg-zinc-50/70 p-2 dark:border-zinc-700 dark:bg-zinc-900/60">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-semibold text-zinc-600 dark:text-zinc-300">
          {label}
        </span>
        <button
          type="button"
          onClick={onClose}
          title="Close editor"
          aria-label="Close color editor"
          className="cursor-pointer rounded px-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          ✕
        </button>
      </div>

      <div className="mb-2 flex items-center gap-2">
        <span
          className="size-6 shrink-0 rounded border border-zinc-300 dark:border-zinc-600"
          style={{ background: rgbaFrom({ hex: current, alpha }) }}
        />
        <input
          value={hex}
          onChange={(e) => onHexInput(e.target.value)}
          spellCheck={false}
          className="w-24 rounded border border-zinc-300 bg-white px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
        />
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(alpha * 100)}
          onChange={(e) => onAlphaChange(Number(e.target.value) / 100)}
          aria-label={`${label} opacity`}
          className="min-w-0 flex-1 cursor-pointer accent-sky-600"
        />
        <span className="w-9 shrink-0 text-end tabular-nums text-zinc-400">
          {Math.round(alpha * 100)}%
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="w-3 shrink-0 text-zinc-400">H</span>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={h}
            onChange={(e) => onChange(hslToHex(Number(e.target.value), s, l))}
            aria-label="Hue"
            className="ef-tuner-range w-full cursor-pointer"
            style={{ background: hueRamp, color: hslToHex(h, 100, 50) }}
          />
          <span className="w-8 shrink-0 text-end tabular-nums text-zinc-400">
            {h}°
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 shrink-0 text-zinc-400">S</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={s}
            onChange={(e) => onChange(hslToHex(h, Number(e.target.value), l))}
            aria-label="Saturation"
            className="ef-tuner-range w-full cursor-pointer"
            style={{ background: satRamp, color: current }}
          />
          <span className="w-8 shrink-0 text-end tabular-nums text-zinc-400">
            {s}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 shrink-0 text-zinc-400">L</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={l}
            onChange={(e) => onChange(hslToHex(h, s, Number(e.target.value)))}
            aria-label="Lightness"
            className="ef-tuner-range w-full cursor-pointer"
            style={{ background: litRamp, color: current }}
          />
          <span className="w-8 shrink-0 text-end tabular-nums text-zinc-400">
            {l}%
          </span>
        </div>
      </div>
    </div>
  );
}