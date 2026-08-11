import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { documents } from "@/db/schema";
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

  const rows = await db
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

  if (rows.length === 0 || rows[0].status !== "published") {
    notFound();
  }

  const doc = rows[0];
  const { intro, tree } = buildDocTree(doc.contentMd);

  return (
    <DocShell
      doc={{
        title: doc.title,
        authority: doc.authority,
        effectiveDate: doc.effectiveDate
          ? doc.effectiveDate.toLocaleDateString("fr-FR")
          : null,
        updatedAt: doc.updatedAt.toLocaleDateString("fr-FR"),
      }}
      intro={intro}
      tree={tree}
      pdfUrl={`/api/doc/${slug}/pdf`}
    />
  );
}
