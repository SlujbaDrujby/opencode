import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  FORUM_CATEGORY_SLUGS,
  getCategoryBySlug,
  listThreads,
  resolveThreadTitle,
} from "@/lib/forum";
import { getSessionUser } from "@/lib/session";
import { formatDateTime } from "@/lib/format";
import { NewTopicForm } from "@/components/forum/NewTopicForm";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category: categorySlug } = await params;
  if (!(FORUM_CATEGORY_SLUGS as readonly string[]).includes(categorySlug)) return {};
  const t = await getTranslations("forum");
  return {
    title: t(`categories.${categorySlug}.title`),
    alternates: alternatesFor(locale, `/forum/c/${categorySlug}`),
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category: categorySlug } = await params;
  if (!(FORUM_CATEGORY_SLUGS as readonly string[]).includes(categorySlug)) {
    notFound();
  }

  const t = await getTranslations("forum");
  const category = await getCategoryBySlug(categorySlug);
  if (!category) notFound();

  const [sessionUser, threads] = await Promise.all([
    getSessionUser(),
    listThreads(category.id),
  ]);

  const resolvedThreads = await Promise.all(
    threads.map(async (thread) => ({
      ...thread,
      displayTitle: await resolveThreadTitle(
        thread.id,
        thread.title,
        thread.lang as Locale,
        locale as Locale,
      ),
    })),
  );

  return (
    <div className="overflow-y-auto">
      <div className="mx-auto max-w-4xl px-6 pb-16 pt-10">
        <Link
          href="/forum"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          ← {t("backToForum")}
        </Link>
        <header className="mb-8 mt-3">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t(`categories.${category.slug}.title`)}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {t(`categories.${category.slug}.description`)}
          </p>
        </header>

        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">
              {t("topicsTitle")}
            </h2>
            {resolvedThreads.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-400 dark:border-zinc-700">
                {t("emptyCategory")}
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 overflow-hidden rounded-xl border border-zinc-200 bg-white/80 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/60">
                {resolvedThreads.map((thread) => (
                  <li key={thread.id}>
                    <Link
                      href={`/forum/t/${thread.id}`}
                      className="block px-4 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    >
                      <div className="flex items-center gap-2">
                        {thread.pinned && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                            {t("pinned")}
                          </span>
                        )}
                        {thread.locked && (
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                            {t("locked")}
                          </span>
                        )}
                        <h3 className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                          {thread.displayTitle.text}
                        </h3>
                        {thread.displayTitle.translated && (
                          <span className="shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                            AI
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        {t("by", { name: thread.authorName })} ·{" "}
                        {formatDateTime(thread.createdAt, locale)} ·{" "}
                        {t("replies", { count: Math.max(0, thread.postCount - 1) })}
                        {thread.lastPostAt && (
                          <>
                            {" · "}
                            {t("lastActivity")}{" "}
                            {formatDateTime(thread.lastPostAt, locale)}
                          </>
                        )}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            {sessionUser ? (
              <NewTopicForm categorySlug={category.slug} defaultLang={locale} />
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-center dark:border-zinc-700">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {t("loginToPost")}
                </p>
                <Link
                  href="/login"
                  className="mt-3 inline-block rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                >
                  {t("loginCta")}
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
