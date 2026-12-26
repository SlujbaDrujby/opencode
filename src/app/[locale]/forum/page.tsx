import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getForumCategoryStats } from "@/lib/forum";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("forum");
  return {
    title: t("title"),
    alternates: alternatesFor(locale, "/forum"),
  };
}

const CATEGORY_ICONS: Record<string, string> = {
  help: "M12 2a7 7 0 0 0-7 7c0 3.5 2.6 5.5 4 7 .8.8 1 1.6 1 3h4c0-1.4.2-2.2 1-3 1.4-1.5 4-3.5 4-7a7 7 0 0 0-7-7Zm-2 20h4",
  legal: "M12 3v18m-7-4c0-2 1.5-3 3.5-3H16m-9-4c0-2 1.5-3 3.5-3H16M5 21h14M16 4h3v10h-3a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0-5Zm0 0H8a3 3 0 0 0-3 3v10",
  documents:
    "M7 3h7l4 4v14H7V3Zm7 0v4h4M9.5 13h5m-5 4h5m-5-8h2",
  feedback:
    "M4 5h16v11H8l-4 4V5Zm4 5h8m-8 3h5",
};

export default async function ForumPage() {
  const t = await getTranslations("forum");
  const categories = await getForumCategoryStats();

  return (
    <div className="overflow-y-auto">
      <div className="mx-auto max-w-4xl px-6 pb-16 pt-10">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t("title")}
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            {t("subtitle")}
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/forum/c/${cat.slug}`}
              className="group rounded-xl border border-zinc-200 bg-white/80 p-5 transition-all hover:border-sky-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-sky-700"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-indigo-600 text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                  aria-hidden
                >
                  <path d={CATEGORY_ICONS[cat.slug] ?? CATEGORY_ICONS.help} />
                </svg>
              </span>
              <h2 className="mt-3 font-semibold text-zinc-900 group-hover:text-sky-700 dark:text-zinc-100 dark:group-hover:text-sky-400">
                {t(`categories.${cat.slug}.title`)}
              </h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {t(`categories.${cat.slug}.description`)}
              </p>
              <p className="mt-3 text-xs text-zinc-400">
                {t("threadsCount", { count: cat.threads })} ·{" "}
                {t("messagesCount", { count: cat.posts })}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
