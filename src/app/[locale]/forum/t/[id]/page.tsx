import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  getThreadById,
  listPosts,
  resolvePostBody,
  resolveThreadTitle,
} from "@/lib/forum";
import { getSessionUser } from "@/lib/session";
import { formatDateTime } from "@/lib/format";
import { PostMarkdown } from "@/components/forum/PostMarkdown";
import { ReplyForm } from "@/components/forum/ReplyForm";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const thread = await getThreadById(id);
  if (!thread) return {};
  const title = await resolveThreadTitle(
    thread.id,
    thread.title,
    thread.lang as Locale,
    locale as Locale,
  );
  return {
    title: title.text,
    robots: { index: false, follow: true },
    alternates: alternatesFor(locale, `/forum/t/${id}`),
  };
}

const AVATAR_COLORS = [
  "bg-sky-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-amber-500",
];

function avatarColor(id: string) {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const t = await getTranslations("forum");

  const thread = await getThreadById(id);
  if (!thread) notFound();

  const [sessionUser, posts] = await Promise.all([
    getSessionUser(),
    listPosts(thread.id),
  ]);

  const title = await resolveThreadTitle(
    thread.id,
    thread.title,
    thread.lang as Locale,
    locale as Locale,
  );

  const resolvedPosts = await Promise.all(
    posts.map(async (post) => ({
      ...post,
      body: await resolvePostBody(
        post.id,
        post.bodyMd,
        post.lang as Locale,
        locale as Locale,
      ),
    })),
  );

  return (
    <div className="overflow-y-auto">
      <div className="mx-auto max-w-3xl px-6 pb-16 pt-10">
        <Link
          href={`/forum/c/${thread.category_slug}`}
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          ← {t(`categories.${thread.category_slug}.title`)}
        </Link>

        <header className="mb-6 mt-3 border-b border-zinc-200 pb-5 dark:border-zinc-800">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {title.text}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
            <span>{t("by", { name: thread.author_name })}</span>
            <span>·</span>
            <span>{formatDateTime(thread.created_at, locale)}</span>
            {title.translated && (
              <>
                <span>·</span>
                <span className="rounded-full bg-sky-50 px-2 py-0.5 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                  AI
                </span>
              </>
            )}
          </p>
        </header>

        <ul className="space-y-4">
          {resolvedPosts.map((post, index) => (
            <li
              key={post.id}
              className="rounded-xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(post.authorId)}`}
                  aria-hidden
                >
                  {post.authorName.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {post.authorName}
                    {index === 0 && (
                      <span className="ms-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-normal text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                        {t("author")}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {formatDateTime(post.createdAt, locale)}
                  </p>
                </div>
                {post.body.translated && (
                  <span className="ms-auto shrink-0 rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                    {t("autoTranslated")}
                  </span>
                )}
              </div>

              <div className="mt-3">
                <PostMarkdown>{post.body.text}</PostMarkdown>
              </div>

              {post.body.translated && (
                <details className="mt-2 border-t border-zinc-100 pt-2 dark:border-zinc-800">
                  <summary className="cursor-pointer select-none text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
                    {t("showOriginal")}
                  </summary>
                  <div className="mt-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900">
                    <PostMarkdown>{post.bodyMd}</PostMarkdown>
                  </div>
                </details>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-8">
          {sessionUser ? (
            thread.locked ? (
              <p className="rounded-xl border border-dashed border-zinc-300 p-4 text-center text-sm text-zinc-400 dark:border-zinc-700">
                {t("errLocked")}
              </p>
            ) : (
              <ReplyForm threadId={thread.id} defaultLang={locale} />
            )
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-300 p-6 text-center dark:border-zinc-700">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {t("loginToReply")}
              </p>
              <Link
                href="/login"
                className="mt-3 inline-block rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                {t("loginCta")}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
