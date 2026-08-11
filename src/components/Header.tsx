import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LangSwitcher } from "./LangSwitcher";

export function Header() {
  const t = useTranslations("nav");

  const links = [
    { href: "/", label: t("home") },
    { href: "/docs", label: t("docs") },
    { href: "/forms", label: t("forms") },
    { href: "/assistant", label: t("assistant") },
    { href: "/forum", label: t("forum") },
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-indigo-600 text-sm text-white">
            ⚖
          </span>
          <span className="hidden sm:inline">Enfance-Famille</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitcher />
          <Link
            href="/account"
            className="rounded-md bg-zinc-950 px-3 py-2 text-sm text-white transition-opacity hover:opacity-80 dark:bg-white dark:text-zinc-950"
          >
            {t("account")}
          </Link>
        </div>
      </div>
    </header>
  );
}
