import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LangSwitcher } from "./LangSwitcher";
import { UserMenu } from "./UserMenu";
import { Tx } from "@/components/edit/Tx";

export async function Header() {
  const t = await getTranslations("nav");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-indigo-600 text-sm text-white">
              ?
            </span>
            <span className="hidden sm:inline">Enfance-Famille</span>
          </Link>
          <nav className="flex items-center gap-5">
            <Link
              href="/forum"
              className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <Tx k="nav.forum">{t("forum")}</Tx>
            </Link>
            <Link
              href="/forms"
              className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <Tx k="nav.forms">{t("forms")}</Tx>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <UserMenu />
          <LangSwitcher />
        </div>
      </div>
    </header>
  );
}
