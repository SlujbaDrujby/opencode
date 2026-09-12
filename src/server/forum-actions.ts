"use server";

import { eq, sql } from "drizzle-orm";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import {
  forumPosts,
  forumThreads,
} from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import {
  getCategoryBySlug,
  hasRecentActivity,
} from "@/lib/forum";
import { locales } from "@/i18n/routing";

export type ForumActionState = { error?: string };

const TITLE_MIN = 4;
const TITLE_MAX = 180;
const BODY_MIN = 2;
const BODY_MAX = 20000;

function readLang(value: FormDataEntryValue | null): string {
  const lang = String(value ?? "fr");
  return (locales as readonly string[]).includes(lang) ? lang : "fr";
}

export async function createThreadAction(
  _prev: ForumActionState,
  formData: FormData,
): Promise<ForumActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return { error: "errAuth" };

  const categorySlug = String(formData.get("category") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, TITLE_MAX + 1);
  const body = String(formData.get("body") ?? "").trim().slice(0, BODY_MAX + 1);
  const lang = readLang(formData.get("lang"));

  if (title.length < TITLE_MIN || body.length < BODY_MIN) {
    return { error: "errTooShort" };
  }
  if (title.length > TITLE_MAX || body.length > BODY_MAX) {
    return { error: "errTooLong" };
  }

  if ((await hasRecentActivity(sessionUser.id, "thread")) >= 3) {
    return { error: "errRate" };
  }

  const category = await getCategoryBySlug(categorySlug);
  if (!category) return { error: "errGeneric" };

  const now = new Date();
  const [thread] = await db
    .insert(forumThreads)
    .values({
      category_id: category.id,
      author_id: sessionUser.id,
      title,
      lang,
      post_count: 1,
      last_post_at: now,
    })
    .returning({ id: forumThreads.id });

  await db.insert(forumPosts).values({
    thread_id: thread.id,
    author_id: sessionUser.id,
    body_md: body,
    lang,
  });

  const locale = await getLocale();
  redirect({ href: `/forum/t/${thread.id}`, locale });
}

export async function replyThreadAction(
  _prev: ForumActionState,
  formData: FormData,
): Promise<ForumActionState> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) return { error: "errAuth" };

  const threadId = String(formData.get("threadId") ?? "");
  const body = String(formData.get("body") ?? "").trim().slice(0, BODY_MAX + 1);
  const lang = readLang(formData.get("lang"));

  if (body.length < BODY_MIN) return { error: "errTooShort" };
  if (body.length > BODY_MAX) return { error: "errTooLong" };

  if ((await hasRecentActivity(sessionUser.id, "post")) >= 5) {
    return { error: "errRate" };
  }

  const [thread] = await db
    .select({
      id: forumThreads.id,
      locked: forumThreads.locked,
    })
    .from(forumThreads)
    .where(eq(forumThreads.id, threadId))
    .limit(1);
  if (!thread) return { error: "errGeneric" };
  if (thread.locked) return { error: "errLocked" };

  const now = new Date();
  await db.insert(forumPosts).values({
    thread_id: thread.id,
    author_id: sessionUser.id,
    body_md: body,
    lang,
  });
  await db
    .update(forumThreads)
    .set({
      post_count: sql`${forumThreads.post_count} + 1`,
      last_post_at: now,
      updated_at: now,
    })
    .where(eq(forumThreads.id, thread.id));

  const locale = await getLocale();
  redirect({ href: `/forum/t/${threadId}`, locale });
}
