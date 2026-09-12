"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { Link, useRouter } from "@/i18n/navigation";
import { Tx } from "@/components/edit/Tx";

export function RegisterForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(t("passwordShort"));
      return;
    }
    setPending(true);
    const { error: err } = await authClient.signUp.email({
      email,
      password,
      name,
    });
    setPending(false);
    if (err) {
      setError(t("registerError"));
      return;
    }
    router.push("/forum");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70"
    >
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
        <Tx k="auth.registerTitle">{t("registerTitle")}</Tx>
      </h1>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        <Tx k="auth.registerSubtitle">{t("registerSubtitle")}</Tx>
      </p>

      <label className="mt-5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Tx k="auth.name">{t("name")}</Tx>
      </label>
      <input
        type="text"
        required
        maxLength={60}
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoComplete="name"
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      <label className="mt-3 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Tx k="auth.email">{t("email")}</Tx>
      </label>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />

      <label className="mt-3 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Tx k="auth.password">{t("password")}</Tx>
      </label>
      <input
        type="password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
      <p className="mt-1 text-xs text-zinc-400">
        <Tx k="auth.passwordHint">{t("passwordHint")}</Tx>
      </p>

      {error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        <Tx k={pending ? "auth.busy" : "auth.signUp"}>
          {pending ? t("busy") : t("signUp")}
        </Tx>
      </button>

      <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
        <Tx k="auth.toLogin">{t("toLogin")}</Tx>{" "}
        <Link
          href="/login"
          className="font-medium text-sky-600 hover:underline dark:text-sky-400"
        >
          <Tx k="auth.signInLink">{t("signInLink")}</Tx>
        </Link>
      </p>
    </form>
  );
}
