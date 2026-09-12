import { useTranslations } from "next-intl";
import { Tx } from "@/components/edit/Tx";

export function Footer() {
  const t = useTranslations();

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-semibold">
              <Tx k="emergency.title">{t("emergency.title")}</Tx>
            </h3>
            <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <a href="tel:119" className="hover:underline">
                  <Tx k="emergency.phone119">{t("emergency.phone119")}</Tx>
                </a>
              </li>
              <li>
                <a href="tel:3919" className="hover:underline">
                  <Tx k="emergency.phone3919">{t("emergency.phone3919")}</Tx>
                </a>
              </li>
              <li>
                <a href="tel:15" className="hover:underline">
                  <Tx k="emergency.phone15">{t("emergency.phone15")}</Tx>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Enfance-Famille</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              <Tx k="footer.disclaimer">{t("footer.disclaimer")}</Tx>
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
          © {new Date().getFullYear()}{" "}
          <Tx k="footer.rights">{t("footer.rights")}</Tx>
        </div>
      </div>
    </footer>
  );
}
