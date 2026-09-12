import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  forumCategories,
  forumPosts,
  forumThreads,
  forumTranslations,
  user,
} from "@/db/schema";
import type { Locale } from "@/i18n/routing";
import { mistralTranslate } from "@/lib/llm";

export const FORUM_CATEGORY_SLUGS = [
  "help",
  "legal",
  "documents",
  "feedback",
] as const;

let categoriesReady: Promise<void> | null = null;

export function ensureForumCategories(): Promise<void> {
  if (!categoriesReady) {
    categoriesReady = db
      .insert(forumCategories)
      .values(
        FORUM_CATEGORY_SLUGS.map((slug, i) => ({ slug, position: i })),
      )
      .onConflictDoNothing()
      .then(() => undefined)
      .catch((e) => {
        categoriesReady = null;
        throw e;
      });
  }
  return categoriesReady;
}

export async function getCategoryBySlug(slug: string) {
  await ensureForumCategories();
  const [row] = await db
    .select()
    .from(forumCategories)
    .where(eq(forumCategories.slug, slug))
    .limit(1);
  return row ?? null;
}

export type CategoryStats = {
  id: string;
  slug: string;
  threads: number;
  posts: number;
};

export async function getForumCategoryStats(): Promise<CategoryStats[]> {
  await ensureForumCategories();
  const cats = await db
    .select()
    .from(forumCategories)
    .orderBy(forumCategories.position);

  const threadCounts = await db
    .select({
      category_id: forumThreads.category_id,
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(forumThreads)
    .groupBy(forumThreads.category_id);

  const postCounts = await db
    .select({
      category_id: forumThreads.category_id,
      count: sql<number>`count(${forumPosts.id})`.mapWith(Number),
    })
    .from(forumPosts)
    .innerJoin(forumThreads, eq(forumPosts.thread_id, forumThreads.id))
    .groupBy(forumThreads.category_id);

  return cats.map((c) => ({
    id: c.id,
    slug: c.slug,
    threads: threadCounts.find((t) => t.category_id === c.id)?.count ?? 0,
    posts: postCounts.find((t) => t.category_id === c.id)?.count ?? 0,
  }));
}

export type ForumThreadListItem = {
  id: string;
  title: string;
  lang: string;
  authorName: string;
  pinned: boolean;
  locked: boolean;
  postCount: number;
  createdAt: Date;
  lastPostAt: Date | null;
};

export async function listThreads(
  categoryId: string,
): Promise<ForumThreadListItem[]> {
  const rows = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      lang: forumThreads.lang,
      pinned: forumThreads.pinned,
      locked: forumThreads.locked,
      post_count: forumThreads.post_count,
      created_at: forumThreads.created_at,
      last_post_at: forumThreads.last_post_at,
      author_name: user.name,
    })
    .from(forumThreads)
    .innerJoin(user, eq(forumThreads.author_id, user.id))
    .where(eq(forumThreads.category_id, categoryId))
    .orderBy(
      desc(forumThreads.pinned),
      desc(sql`coalesce(${forumThreads.last_post_at}, ${forumThreads.created_at})`),
    )
    .limit(50);

  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    lang: r.lang,
    authorName: r.author_name,
    pinned: r.pinned,
    locked: r.locked,
    postCount: r.post_count,
    createdAt: r.created_at,
    lastPostAt: r.last_post_at,
  }));
}

export async function getThreadById(id: string) {
  const [row] = await db
    .select({
      id: forumThreads.id,
      title: forumThreads.title,
      lang: forumThreads.lang,
      author_name: user.name,
      locked: forumThreads.locked,
      category_id: forumThreads.category_id,
      category_slug: forumCategories.slug,
      created_at: forumThreads.created_at,
    })
    .from(forumThreads)
    .innerJoin(user, eq(forumThreads.author_id, user.id))
    .innerJoin(
      forumCategories,
      eq(forumThreads.category_id, forumCategories.id),
    )
    .where(eq(forumThreads.id, id))
    .limit(1);
  return row ?? null;
}

export type ForumPostItem = {
  id: string;
  bodyMd: string;
  lang: string;
  authorId: string;
  authorName: string;
  createdAt: Date;
};

export async function listPosts(threadId: string): Promise<ForumPostItem[]> {
  const rows = await db
    .select({
      id: forumPosts.id,
      body_md: forumPosts.body_md,
      lang: forumPosts.lang,
      author_id: forumPosts.author_id,
      author_name: user.name,
      created_at: forumPosts.created_at,
    })
    .from(forumPosts)
    .innerJoin(user, eq(forumPosts.author_id, user.id))
    .where(
      and(eq(forumPosts.thread_id, threadId), eq(forumPosts.status, "published")),
    )
    .orderBy(forumPosts.created_at)
    .limit(200);

  return rows.map((r) => ({
    id: r.id,
    bodyMd: r.body_md,
    lang: r.lang,
    authorId: r.author_id,
    authorName: r.author_name,
    createdAt: r.created_at,
  }));
}

const ENTITY_THREAD_TITLE = "thread_title";
const ENTITY_POST_BODY = "post_body";

export type ResolvedText = { text: string; translated: boolean };

async function fromCacheOrLLM(
  entityType: string,
  entityId: string,
  text: string,
  source: Locale,
  target: Locale,
): Promise<ResolvedText> {
  if (source === target || !text.trim()) {
    return { text, translated: false };
  }

  const [cached] = await db
    .select({ content: forumTranslations.content })
    .from(forumTranslations)
    .where(
      and(
        eq(forumTranslations.entity_type, entityType),
        eq(forumTranslations.entity_id, entityId),
        eq(forumTranslations.lang, target),
      ),
    )
    .limit(1);
  if (cached) return { text: cached.content, translated: true };

  const result = await mistralTranslate(text, source, target);
  if (!result) return { text, translated: false };

  await db
    .insert(forumTranslations)
    .values({
      entity_type: entityType,
      entity_id: entityId,
      lang: target,
      content: result.text,
      ai_model: result.model,
    })
    .onConflictDoNothing();

  return { text: result.text, translated: true };
}

export async function resolveThreadTitle(
  threadId: string,
  title: string,
  source: Locale,
  target: Locale,
): Promise<ResolvedText> {
  return fromCacheOrLLM(
    ENTITY_THREAD_TITLE,
    threadId,
    title,
    source,
    target,
  );
}

export async function resolvePostBody(
  postId: string,
  bodyMd: string,
  source: Locale,
  target: Locale,
): Promise<ResolvedText> {
  return fromCacheOrLLM(
    ENTITY_POST_BODY,
    postId,
    bodyMd,
    source,
    target,
  );
}

export async function hasRecentActivity(
  userId: string,
  kind: "thread" | "post",
): Promise<number> {
  if (kind === "thread") {
    const [row] = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(forumThreads)
      .where(
        and(
          eq(forumThreads.author_id, userId),
          gte(forumThreads.created_at, new Date(Date.now() - 60 * 60 * 1000)),
        ),
      );
    return row?.count ?? 0;
  }
  const [row] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(forumPosts)
    .where(
      and(
        eq(forumPosts.author_id, userId),
        gte(forumPosts.created_at, new Date(Date.now() - 60 * 1000)),
      ),
    );
  return row?.count ?? 0;
}
