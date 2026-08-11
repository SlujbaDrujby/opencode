import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { recentChanges, typeLabels } from "@/lib/changelog";

const typeStyles: Record<keyof typeof typeLabels, string> = {
  reglement:
    "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  loi: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  decret: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  convention:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
};

export function Changelog() {
  const t = useTranslations("changelog");

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight">{t("title")}</h2>
        <Link
          href="/docs"
          className="text-sm text-sky-600 hover:underline dark:text-sky-400"
        >
          {t("seeAll")} →
        </Link>
      </div>

      {recentChanges.length === 0 ? (
        <p className="text-zinc-500">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {recentChanges.map((doc) => (
            <li key={doc.id}>
              <Link
                href={`/docs/${doc.id}`}
                className="flex flex-col gap-2 px-4 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${typeStyles[doc.type]}`}
                  >
                    {typeLabels[doc.type]}
                  </span>
                  <div>
                    <p className="font-medium">{doc.title}</p>
                    <p className="text-sm text-zinc-500">{doc.authority}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-zinc-500">
                  <span
                    className={`flex items-center gap-1.5 ${doc.verified ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${doc.verified ? "bg-emerald-500" : "bg-amber-500"}`}
                    />
                    {doc.verified ? "✓" : "!"}
                  </span>
                  <time dateTime={doc.updatedAt}>
                    {new Date(doc.updatedAt).toLocaleDateString("fr-FR")}
                  </time>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
