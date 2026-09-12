"use client";

import { useEffect, useRef, useState } from "react";
import {
  DOC_CONTENT_COLORS,
  BOX_VARS_STORAGE_KEY,
  type DocBoxColor,
} from "@/lib/site-config";
import { saveColorDefaults } from "@/server/doc-admin-actions";

type RowKey = keyof typeof DOC_CONTENT_COLORS;

const STORAGE_KEY = BOX_VARS_STORAGE_KEY;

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

const rgbaFrom = (c: DocBoxColor): string => {
  const h = c.hex.replace(/^#/, "");
  const full = h.length === 3 ? [...h].map((x) => x + x).join("") : h;
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${c.alpha})`;
};

const defaults = (): Record<RowKey, DocBoxColor> => ({ ...DOC_CONTENT_COLORS });

const loadStored = (): Record<RowKey, DocBoxColor> | null => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Record<RowKey, DocBoxColor>>;
    const next = defaults();
    for (const key of Object.keys(next) as RowKey[]) {
      const v = parsed[key];
      if (v && typeof v.hex === "string" && typeof v.alpha === "number") {
        next[key] = { hex: v.hex, alpha: v.alpha };
      }
    }
    return next;
  } catch {
    return null;
  }
};

const apply = (name: string, value: string) => {
  document.documentElement.style.setProperty(name, value);
};

const applyAll = (rows: Record<RowKey, DocBoxColor>) => {
  for (const key of Object.keys(rows) as RowKey[]) {
    apply(VAR_NAME[key], rgbaFrom(rows[key]));
  }
};

export function ColorTuner() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Record<RowKey, DocBoxColor>>(
    () => loadStored() ?? defaults()
  );
  const [copied, setCopied] = useState(false);
  const [sync, setSync] = useState<Exclude<SyncState, "idle"> | "idle">("idle");
  const savingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const stored = loadStored();
    if (stored) applyAll(stored);
  }, []);

  useEffect(
    () => () => {
      if (savingTimer.current) clearTimeout(savingTimer.current);
    },
    [],
  );

  const syncDefaults = (next: Record<RowKey, DocBoxColor>) => {
    setSync("saving");
    if (savingTimer.current) clearTimeout(savingTimer.current);
    savingTimer.current = setTimeout(async () => {
      const res = await saveColorDefaults(
        next as Parameters<typeof saveColorDefaults>[0],
      );
      setSync(res.ok ? "saved" : "error");
      if (res.ok) {
        setTimeout(() => setSync("idle"), 2000);
      }
    }, 600);
  };

  const update = (key: RowKey, patch: Partial<DocBoxColor>) => {
    const next = { ...rows, [key]: { ...rows[key], ...patch } };
    setRows(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    apply(VAR_NAME[key], rgbaFrom(next[key]));
    syncDefaults(next);
  };

  const reset = () => {
    const next = defaults();
    setRows(next);
    window.localStorage.removeItem(STORAGE_KEY);
    applyAll(next);
    setCopied(false);
    syncDefaults(next);
  };

  const copy = async () => {
    const lines = (Object.keys(rows) as RowKey[])
      .map((k) => `  ${k}: { hex: "${rows[k].hex}", alpha: ${rows[k].alpha} },`)
      .join("\n");
    const snippet = `export const DOC_CONTENT_COLORS = {\n${lines}\n} as const;`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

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
    <div className="fixed bottom-4 inset-inline-end-4 z-[90] w-72 rounded-md border border-zinc-200 bg-white/95 p-3 text-xs text-zinc-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/95 dark:text-zinc-300">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-semibold uppercase tracking-wide text-zinc-500">
          Doc box colors
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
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
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-400">
          <span>Default code sync</span>
          {sync === "saving" && (
            <span className="text-zinc-500">saving…</span>
          )}
          {sync === "saved" && (
            <span className="text-emerald-600 dark:text-emerald-400">
              saved to site-config.ts
            </span>
          )}
          {sync === "error" && (
            <span className="text-rose-600 dark:text-rose-400">
              error — write blocked (server deploy?)
            </span>
          )}
          {sync === "idle" && <span>auto</span>}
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