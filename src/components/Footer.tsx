import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h3 className="mb-3 text-sm font-semibold">
              {t("emergency.title")}
            </h3>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <a href="tel:119" className="hover:underline">
                  {t("emergency.phone119")}
                </a>
              </li>
              <li>
                <a href="tel:3919" className="hover:underline">
                  {t("emergency.phone3919")}
                </a>
              </li>
              <li>
                <a href="tel:15" className="hover:underline">
                  {t("emergency.phone15")}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">{t("nav.docs")}</h3>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/docs" className="hover:underline">
                  {t("nav.docs")}
                </Link>
              </li>
              <li>
                <Link href="/forms" className="hover:underline">
                  {t("nav.forms")}
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="hover:underline">
                  {t("nav.assistant")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Enfance-Famille</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("footer.disclaimer")}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          © {new Date().getFullYear()} {t("footer.rights")}
        </div>
      </div>
    </footer>
  );
}
