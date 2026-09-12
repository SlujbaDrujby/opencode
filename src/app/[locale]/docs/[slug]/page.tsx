import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { buildDocTree } from "@/lib/doc-tree";
import { DocShell } from "@/components/doc/DocShell";
import { readDocFile } from "@/lib/document-file";
import { readTranslationFile } from "@/lib/translation-file";

export const dynamic = "force-dynamic";

export default async function DocPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const doc = readDocFile(slug);
  if (!doc.exists) notFound();

  let contentMd = doc.contentMd;
  let docTitle = slug;

  if (locale !== "fr") {
    // Переводы — файлы на диске: data/translations/<slug>.<lang>.md
    const tr = readTranslationFile(slug, locale);
    if (tr.exists) {
      if (tr.contentMd) contentMd = tr.contentMd;
      if (tr.title) docTitle = tr.title;
    }
  }

  const { intro, tree } = buildDocTree(contentMd);

  return (
    <DocShell
      doc={{
        title: docTitle,
        authority: "Département de Maine-et-Loire",
        effectiveDate: "25/06/2025",
        updatedAt: doc.updatedAt
          ? doc.updatedAt.toLocaleDateString("fr-FR")
          : "2025",
      }}
      intro={intro}
      tree={tree}
      pdfUrl={`/api/doc/${slug}/pdf`}
      slug={slug}
    />
  );
}