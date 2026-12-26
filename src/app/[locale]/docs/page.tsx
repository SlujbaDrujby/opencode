import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { documents } from "@/db/schema";
import { alternatesFor } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("nav");
  return {
    title: t("docs"),
    alternates: alternatesFor(locale, "/docs"),
  };
}

export default async function DocsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("nav");
  const docsT = await getTranslations("docs");

  let docs: Array<{
    id: string;
    slug: string;
    title: string;
    authority: string;
    type: string;
    effectiveDate: Date | null;
    updatedAt: Date;
  }> = [];

  try {
    docs = await db
      .select({
        id: documents.id,
        slug: documents.slug,
        title: documents.title,
        authority: documents.authority,
        type: documents.type,
        effectiveDate: documents.effective_date,
        updatedAt: documents.updated_at,
      })
      .from(documents)
      .where(eq(documents.status, "published"))
      .orderBy(desc(documents.updated_at));
  } catch {
    // Database not available
  }

  return (
    <div className="mx-auto h-full max-w-4xl overflow-y-auto px-6 py-10">
      <h1 className="text-3xl font-bold tracking-tight">{t("docs")}</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">{docsT("subtitle")}</p>

      {docs.length === 0 ? (
        <p className="mt-10 text-zinc-500">{docsT("empty")}</p>
      ) : (
        <ul className="mt-8 divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {docs.map((doc) => (
            <li key={doc.id}>
              <Link
                href={`/docs/${doc.slug}`}
                className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <span className="font-medium">{doc.title}</span>
                <span className="text-sm text-zinc-500">{doc.authority}</span>
                <span className="text-xs text-zinc-400">
                  {doc.effectiveDate
                    ? `${docsT("effective")} ${doc.effectiveDate.toLocaleDateString("fr-FR")}`
                    : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
