"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { createThreadAction } from "@/server/forum-actions";
import type { ForumActionState } from "@/server/forum-actions";
import { localeNames, locales } from "@/i18n/routing";

export function NewTopicForm({
  categorySlug,
  defaultLang,
}: {
  categorySlug: string;
  defaultLang: string;
}) {
  const t = useTranslations("forum");
  const [state, formAction, pending] = useActionState<
    ForumActionState,
    FormData
  >(createThreadAction, {});

  return (
    <form action={formAction} className="rounded-xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
      <input type="hidden" name="category" value={categorySlug} />
      <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {t("newTopic")}
      </h2>

      <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {t("topicTitle")}
      </label>
      <input
        type="text"
        name="title"
        required
        minLength={4}
        maxLength={180}
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      <label className="mt-3 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {t("languageLabel")}
      </label>
      <select
        name="lang"
        defaultValue={defaultLang}
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      >
        {locales.map((l) => (
          <option key={l} value={l}>
            {localeNames[l]}
          </option>
        ))}
      </select>

      <label className="mt-3 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {t("topicBody")}
      </label>
      <textarea
        name="body"
        required
        minLength={2}
        maxLength={20000}
        rows={6}
        className="mt-1 w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
      <p className="mt-1 text-xs text-zinc-400">{t("markdownHint")}</p>

      {state.error && (
        <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
          {t(state.error)}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-3 w-full rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
      >
        {pending ? t("submitting") : t("submitTopic")}
      </button>
    </form>
  );
}
