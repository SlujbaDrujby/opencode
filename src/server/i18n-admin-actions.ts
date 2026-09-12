"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { i18nOverrides } from "@/db/schema";
import { getSessionUser } from "@/lib/session";
import { locales } from "@/i18n/routing";

const KEY_RE = /^[a-z0-9_]+(\.[a-z0-9_]+)+$/i;
const VALUE_MAX = 2000;

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    throw new Error("forbidden");
  }
  return user;
}

export async function saveI18nOverride(
  locale: string,
  key: string,
  value: string,
): Promise<{ ok: boolean }> {
  const user = await requireAdmin();
  if (
    !(locales as readonly string[]).includes(locale) ||
    !KEY_RE.test(key) ||
    value.length > VALUE_MAX
  ) {
    return { ok: false };
  }
  await db
    .insert(i18nOverrides)
    .values({ locale, key, value, updatedBy: user.id })
    .onConflictDoUpdate({
      target: [i18nOverrides.locale, i18nOverrides.key],
      set: { value, updatedBy: user.id, updatedAt: new Date() },
    });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function resetI18nOverride(
  locale: string,
  key: string,
): Promise<{ ok: boolean }> {
  await requireAdmin();
  if (!(locales as readonly string[]).includes(locale) || !KEY_RE.test(key)) {
    return { ok: false };
  }
  await db
    .delete(i18nOverrides)
    .where(and(eq(i18nOverrides.locale, locale), eq(i18nOverrides.key, key)));
  revalidatePath("/", "layout");
  return { ok: true };
}
