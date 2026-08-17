"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, locales, isRtl } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import { useEffect, useRef, useState } from "react";

export function LangSwitcher() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl[locale] ? "rtl" : "ltr";
  }, [locale]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span aria-hidden>🌐</span>
        <span className="uppercase">{locale}</span>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute end-0 top-full z-50 mt-2 max-h-80 w-56 overflow-auto rounded-xl border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
        >
          {locales.map((l) => (
            <li key={l}>
              <button
                type="button"
                role="option"
                aria-selected={l === locale}
                onClick={() => {
                  setOpen(false);
                  router.replace(pathname, { locale: l });
                }}
                className={`flex w-full items-center justify-between px-3 py-2 text-start text-sm transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
                  l === locale
                    ? "bg-sky-50 font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                    : "text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <span>{localeNames[l]}</span>
                {isRtl[l] && (
                  <span className="text-xs text-zinc-400">RTL</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
