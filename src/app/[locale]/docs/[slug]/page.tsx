import { eq, and } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { documents, translations } from "@/db/schema";
import { buildDocTree } from "@/lib/doc-tree";
import { DocShell } from "@/components/doc/DocShell";

export const dynamic = "force-dynamic";

export default async function DocPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("docs.single");

  let rows: Array<{
    id: string;
    title: string;
    authority: string;
    effectiveDate: Date | null;
    updatedAt: Date;
    contentMd: string;
    status: string;
  }> = [];

  try {
    rows = await db
      .select({
        id: documents.id,
        title: documents.title,
        authority: documents.authority,
        effectiveDate: documents.effective_date,
        updatedAt: documents.updated_at,
        contentMd: documents.content_md,
        status: documents.status,
      })
      .from(documents)
      .where(eq(documents.slug, slug))
      .limit(1);
  } catch {
    // Database not available
  }

  if (rows.length === 0 || rows[0].status !== "published") {
    notFound();
  }

  const doc = rows[0];
  let contentMd = doc.contentMd;
  let docTitle = doc.title;

  if (locale !== "fr") {
    try {
      const [tr] = await db
        .select({ contentMd: translations.content_md, title: translations.title })
        .from(translations)
        .where(
          and(
            eq(translations.document_id, doc.id),
            eq(translations.lang, locale),
            eq(translations.status, "published"),
          ),
        )
        .limit(1);
      if (tr) {
        contentMd = tr.contentMd;
        docTitle = tr.title;
      }
    } catch {
      // fall through to French
    }
  }

  const { intro, tree } = buildDocTree(contentMd);

  return (
    <DocShell
      doc={{
        title: docTitle,
        authority: doc.authority,
        effectiveDate: doc.effectiveDate
          ? doc.effectiveDate.toLocaleDateString("fr-FR")
          : null,
        updatedAt: doc.updatedAt.toLocaleDateString("fr-FR"),
      }}
      intro={intro}
      tree={tree}
      pdfUrl={`/api/doc/${slug}/pdf`}
      slug={slug}
    />
  );
}
