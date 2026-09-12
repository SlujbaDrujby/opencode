"use client";

import { useMemo, useState, useTransition } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { localeNames } from "@/i18n/routing";
import { saveDocText, saveTranslationText } from "@/server/doc-admin-actions";

export type EditorTranslation = {
  lang: string;
  title: string;
  contentMd: string;
  status: string;
  updatedAt: string | null;
};

type Props = {
  slug: string;
  frTitle: string;
  frMd: string;
  translations: EditorTranslation[];
};

const STATUS_LABEL: Record<string, string> = {
  published: "P",
  ai_draft: "D",
  in_review: "R",
  missing: "—",
  needs_review: "?",
};

export function DocEditor({
  slug,
  frTitle,
  frMd,
  translations,
}: Props) {
  const [active, setActive] = useState("fr");
  const [frText, setFrText] = useState(frMd);
  const [frTitleDraft, setFrTitleDraft] = useState(frTitle);
  const [langs, setLangs] = useState<Record<string, { title: string; md: string }>>(
    () => {
      const o: Record<string, { title: string; md: string }> = {};
      for (const t of translations) o[t.lang] = { title: t.title, md: t.contentMd };
      return o;
    },
  );
  const [preview, setPreview] = useState(false);
  const [flash, setFlash] = useState("");
  const [busy, startTransition] = useTransition();

  const statusOf = useMemo(() => {
    const m: Record<string, string> = {};
    for (const t of translations) m[t.lang] = t.status;
    return m;
  }, [translations]);

  const isFr = active === "fr";
  const activeTitle = isFr ? frTitleDraft : (langs[active]?.title ?? "");
  const activeMd = isFr ? frText : (langs[active]?.md ?? "");

  const flashMsg = (msg: string) => {
    setFlash(msg);
    setTimeout(() => setFlash(""), 2000);
  };

  const onSave = () => {
    startTransition(async () => {
      if (isFr) {
        const r = await saveDocText(slug, frText, frTitleDraft.trim());
        if (r.ok) flashMsg("FR enregistré / FR сохранён");
        else flashMsg(`ERROR: ${r.error}`);
      } else {
        const title = activeTitle.trim() || frTitle;
        const r = await saveTranslationText(slug, active, title, activeMd);
        if (r.ok) flashMsg("traduction enregistrée / перевод сохранён");
        else flashMsg(`ERROR: ${r.error}`);
      }
    });
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Admin — document
        </h1>
        <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {slug}
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActive("fr")}
          className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
            active === "fr"
              ? "bg-sky-600 text-white"
              : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          }`}
        >
          FR
        </button>
        {translations.map((t) => (
          <button
            key={t.lang}
            type="button"
            onClick={() => setActive(t.lang)}
            className={`relative rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              active === t.lang
                ? "bg-sky-600 text-white"
                : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
            title={t.lang}
          >
            {localeNames[t.lang as keyof typeof localeNames] ?? t.lang}
            <span
              className={`ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded px-0.5 text-[10px] font-bold ${
                t.status === "published"
                  ? "bg-emerald-500 text-white"
                  : t.status === "ai_draft"
                    ? "bg-amber-500 text-white"
                    : "bg-zinc-400 text-white dark:bg-zinc-600"
              }`}
            >
              {STATUS_LABEL[t.status] ?? t.status.slice(0, 1)}
            </span>
          </button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          Title
          <input
            value={isFr ? frTitleDraft : (langs[active]?.title ?? "")}
            onChange={(e) => {
              if (isFr) setFrTitleDraft(e.target.value);
              else
                setLangs((l) => ({
                  ...l,
                  [active]: { ...l[active], title: e.target.value },
                }));
            }}
            className="w-72 rounded-lg border border-zinc-300 bg-white px-2 py-1 text-sm text-zinc-900 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={preview}
            onChange={(e) => setPreview(e.target.checked)}
            className="h-4 w-4 accent-sky-600"
          />
          Preview
        </label>
        <span className="ml-auto flex items-center gap-2">
          {flash && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
              {flash}
            </span>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onSave}
            className="rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-1.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save"}
          </button>
        </span>
      </div>

      {statusOf[active] && (
        <p className="mb-3 text-xs text-zinc-500 dark:text-zinc-400">
          Status: {statusOf[active]} · last edited{" "}
          {translations.find((t) => t.lang === active)?.updatedAt?.slice(0, 10) ??
            "—"}
        </p>
      )}

      <div className="flex flex-col gap-3 lg:flex-row">
        <textarea
          value={activeMd}
          onChange={(e) => {
            if (isFr) setFrText(e.target.value);
            else
              setLangs((l) => ({
                ...l,
                [active]: { ...l[active], md: e.target.value },
              }));
          }}
          spellCheck={false}
          className={`min-h-[30rem] flex-1 resize-y rounded-xl border border-zinc-300 bg-white px-3 py-3 font-mono text-xs leading-relaxed text-zinc-900 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 ${
            preview ? "lg:max-w-[50%]" : ""
          }`}
        />
        {preview && (
          <div className="flex-1 overflow-y-auto rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {activeMd.slice(0, 50000)}
            </ReactMarkdown>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">
        {activeMd.length.toLocaleString()} chars · FR is source of truth;
        translations are marked as not legally binding on the site.
      </p>
    </div>
  );
}