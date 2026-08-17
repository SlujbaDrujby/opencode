import { Link } from "@/i18n/navigation";
import { LangSwitcher } from "./LangSwitcher";

export function Header() {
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

        <LangSwitcher />
      </div>
    </header>
  );
}
