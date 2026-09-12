"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { replyThreadAction } from "@/server/forum-actions";
import type { ForumActionState } from "@/server/forum-actions";

export function ReplyForm({
  threadId,
  defaultLang,
}: {
  threadId: string;
  defaultLang: string;
}) {
  const t = useTranslations("forum");
  const [state, formAction, pending] = useActionState<
    ForumActionState,
    FormData
  >(replyThreadAction, {});

  return (
    <form
      action={formAction}
      className="rounded-xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
    >
      <input type="hidden" name="threadId" value={threadId} />
      <input type="hidden" name="lang" value={defaultLang} />
      <h2 className="mb-3 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        {t("reply")}
      </h2>
      <textarea
        name="body"
        required
        minLength={2}
        maxLength={20000}
        rows={4}
        placeholder={t("replyPlaceholder")}
        className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      {state.error && (
        <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
          {t(state.error)}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-3 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? t("submitting") : t("submitReply")}
      </button>
    </form>
  );
}
