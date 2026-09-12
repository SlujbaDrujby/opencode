"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import {
  resetI18nOverride,
  saveI18nOverride,
} from "@/server/i18n-admin-actions";

type Props = {
  locale: string;
  frFlat: Record<string, string>;
  overrides: Record<string, string>;
};

export function EditBar({ locale, frFlat, overrides }: Props) {
  const t = useTranslations("editor");
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [key, setKey] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [patch, setPatch] = useState<{
    set: Record<string, string>;
    del: Record<string, true>;
  }>({ set: {}, del: {} });

  const setMode = (v: boolean) => {
    setKey("");
    setEnabled(v);
  };

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("ef-edit", enabled);
    return () => document.body.classList.remove("ef-edit");
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest("[data-i18n]");
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const k = el.getAttribute("data-i18n") ?? "";
      setKey(k);
      setDraft(el.textContent ?? "");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [enabled]);

  if (!enabled) {
    return (
      <button
        type="button"
        onClick={() => setMode(true)}
        className="fixed right-4 bottom-4 z-50 rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-zinc-900"
      >
        {t("toggle")}
      </button>
    );
  }

  const ov: Record<string, string> = { ...overrides };
  for (const k of Object.keys(patch.del)) delete ov[k];
  Object.assign(ov, patch.set);

  const close = () => setKey("");

  const onSave = async () => {
    setBusy(true);
    const res = await saveI18nOverride(locale, key, draft);
    setBusy(false);
    if (res.ok) {
      setPatch((p) => ({
        set: { ...p.set, [key]: draft },
        del: (() => {
          const d = { ...p.del };
          delete d[key];
          return d;
        })(),
      }));
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1500);
      close();
      router.refresh();
    }
  };

  const onReset = async () => {
    setBusy(true);
    const res = await resetI18nOverride(locale, key);
    setBusy(false);
    if (res.ok) {
      setPatch((p) => {
        const s = { ...p.set };
        delete s[key];
        return { set: s, del: { ...p.del, [key]: true } };
      });
      close();
      router.refresh();
    }
  };

  const isOverridden = key !== "" && key in ov;

  return (
    <>
      <div className="fixed right-4 bottom-4 z-[70] flex gap-2">
        {savedFlash && (
          <span className="self-center rounded-full bg-emerald-600 px-3 py-1 text-xs font-medium text-white">
            {t("saved")}
          </span>
        )}
        <button
          type="button"
          onClick={() => setMode(false)}
          className="rounded-full bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          {t("exit")}
        </button>
      </div>

      {key !== "" && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-amber-300 bg-white/95 p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.15)] backdrop-blur dark:border-amber-700 dark:bg-zinc-950/95">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between gap-2">
              <code className="text-xs text-zinc-500 dark:text-zinc-400">
                {key}
                {isOverridden && (
                  <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/60 dark:text-amber-200">
                    {t("overridden")}
                  </span>
                )}
              </code>
              <button
                type="button"
                onClick={close}
                className="text-sm text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                ✕
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              maxLength={2000}
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
            {locale !== "fr" && frFlat[key] !== undefined && (
              <p className="mt-2 truncate text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-semibold">FR:</span> {frFlat[key]}
              </p>
            )}
            <div className="mt-3 flex items-center justify-between">
              {isOverridden ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onReset}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  {t("reset")}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                disabled={busy || draft.trim() === ""}
                onClick={onSave}
                className="rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy ? t("saving") : t("save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
