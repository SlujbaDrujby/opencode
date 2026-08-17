import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LangSwitcher } from "./LangSwitcher";

export function SideNav() {
  const t = useTranslations();
  const nav = useTranslations("nav");

  const links = [
    { href: "/", label: nav("home") },
    { href: "/docs", label: nav("docs") },
    { href: "/forms", label: nav("forms") },
    { href: "/assistant", label: nav("assistant") },
    { href: "/forum", label: nav("forum") },
    { href: "/account", label: nav("account") },
  ] as const;

  return (
    <aside className="flex w-60 shrink-0 flex-col border-s-0 border-e border-zinc-200/70 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/60">
      <div className="p-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-indigo-600 text-sm text-white">
            ⚖
          </span>
          <span>Enfance-Famille</span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2 text-sm">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="block rounded-md px-3 py-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="space-y-3 border-t border-zinc-200/70 p-4 dark:border-zinc-800">
        <LangSwitcher />
        <div className="text-xs text-zinc-500 dark:text-zinc-500">
          <p>{t("emergency.title")}</p>
          <div className="mt-1 space-y-0.5">
            <a href="tel:119" className="block hover:underline">
              119
            </a>
            <a href="tel:3919" className="block hover:underline">
              3919
            </a>
            <a href="tel:15" className="block hover:underline">
              15
            </a>
          </div>
        </div>
      </div>
    </aside>
  );
}
