"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { Tx } from "@/components/edit/Tx";

export function AccountForm({ email }: { email: string }) {
  const t = useTranslations("account");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    const { error } = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: true,
    });
    setBusy(false);
    if (error) {
      setMsg({ kind: "err", text: t("changeError") });
      return;
    }
    setCurrent("");
    setNext("");
    setMsg({ kind: "ok", text: t("changeOk") });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70"
    >
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
        <Tx k="account.title">{t("title")}</Tx>
      </h1>
      <p className="mt-1 truncate text-sm text-zinc-500 dark:text-zinc-400">
        {email}
      </p>

      <label className="mt-5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Tx k="account.currentPassword">{t("currentPassword")}</Tx>
      </label>
      <input
        type="password"
        required
        minLength={8}
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        autoComplete="current-password"
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      <label className="mt-3 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Tx k="account.newPassword">{t("newPassword")}</Tx>
      </label>
      <input
        type="password"
        required
        minLength={8}
        value={next}
        onChange={(e) => setNext(e.target.value)}
        autoComplete="new-password"
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      {msg && (
        <p
          className={`mt-3 rounded-lg px-3 py-2 text-xs ${
            msg.kind === "ok"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {msg.text}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-5 w-full rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        <Tx k={busy ? "account.busy" : "account.save"}>
          {busy ? t("busy") : t("save")}
        </Tx>
      </button>
    </form>
  );
}
