"use client";

import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { Link, useRouter } from "@/i18n/navigation";
import { Tx } from "@/components/edit/Tx";

export function UserMenu() {
  const t = useTranslations("nav");
  const router = useRouter();
  const { data: session, isPending, error } = authClient.useSession();

  if (isPending && !error) {
    return <span className="h-8 w-16 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />;
  }

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        <Tx k="nav.login">{t("login")}</Tx>
      </Link>
    );
  }

  const handleSignOut = async () => {
    await authClient.signOut();
    router.refresh();
    router.push("/");
  };

  return (
    <div className="flex items-center gap-2">
      {session.user.role === "admin" && (
        <Link
          href="/admin/doc"
          className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:hover:bg-amber-900/70"
        >
          Admin
        </Link>
      )}
      <Link
        href="/account"
        className="max-w-[10rem] truncate rounded-full bg-zinc-100 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        title={session.user.email}
      >
        {session.user.name}
      </Link>
      <button
        type="button"
        onClick={handleSignOut}
        className="rounded-full px-2 py-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        <Tx k="nav.logout">{t("logout")}</Tx>
      </button>
    </div>
  );
}
