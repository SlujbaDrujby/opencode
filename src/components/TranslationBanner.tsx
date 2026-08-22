"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const DISMISS_KEY = "translationBannerDismissed";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

export function TranslationBanner({ docSlug }: { docSlug: string }) {
  const locale = useLocale();
  const t = useTranslations("translationDisclaimer");
  const [dismissedHere, setDismissedHere] = useState(false);
  const dismissedStored = useSyncExternalStore(
    subscribe,
    useCallback(() => window.localStorage.getItem(DISMISS_KEY) === "true", []),
    () => false,
  );

  if (locale === "fr" || dismissedHere || dismissedStored) return null;

  const dismiss = () => {
    setDismissedHere(true);
    window.localStorage.setItem(DISMISS_KEY, "true");
  };

  return (
    <div className="border-b border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40">
      <div className="mx-auto max-w-3xl px-8 py-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-lg" aria-hidden>
            ⚠
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              {t("banner")}
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-300">
              {t("legalNote")}
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-400">
              {t("certifiedNote")}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={`/docs/${docSlug}`}
                locale="fr"
                className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-200 dark:bg-amber-900 dark:text-amber-200 dark:hover:bg-amber-800"
              >
                🇫🇷 {t("linkToOriginal")}
              </Link>
              <a
                href="https://www.service-public.fr/particuliers/vosdroits/F12956"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md border border-amber-300 px-3 py-1.5 text-xs text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900"
              >
                {t("certifiedLink")} ↗
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="shrink-0 rounded-md p-1 text-amber-500 transition-colors hover:bg-amber-100 hover:text-amber-700 dark:text-amber-400 dark:hover:bg-amber-900"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
