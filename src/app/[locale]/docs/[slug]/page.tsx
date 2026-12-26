import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { buildDocTree } from "@/lib/doc-tree";
import { DocShell } from "@/components/doc/DocShell";
import { readDocFile, DOC_TITLES } from "@/lib/document-file";
import { readTranslationFile } from "@/lib/translation-file";
import { alternatesFor, SITE_URL, localizedUrl } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

function firstHeading(md: string): string | null {
  for (const line of md.split("\n")) {
    const m = line.match(/^#\s+(.+)$/);
    if (m) return m[1].trim();
  }
  return null;
}

function stripMarkdownIntro(md: string, maxLen = 160): string {
  const lines = md
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#") && !l.trimStart().startsWith("<!--"));
  const first = lines.join(" ").replace(/\*|_|\[([^\]]*)\]\([^)]*\)/g, "$1");
  return first.length > maxLen ? first.slice(0, maxLen).trimEnd() + "…" : first;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const doc = readDocFile(slug);
  if (!doc.exists) return {};
  let title = firstHeading(doc.contentMd) ?? DOC_TITLES[slug] ?? slug;
  let description = stripMarkdownIntro(doc.contentMd);
  if (locale !== "fr") {
    const tr = readTranslationFile(slug, locale);
    if (tr.exists) {
      if (tr.title) title = tr.title;
      if (tr.contentMd) description = stripMarkdownIntro(tr.contentMd);
    }
  }
  return {
    title,
    description,
    alternates: alternatesFor(locale, `/docs/${slug}`),
  };
}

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
  let docTitle = firstHeading(doc.contentMd) ?? DOC_TITLES[slug] ?? slug;

  if (locale !== "fr") {
    // Переводы — файлы на диске: data/translations/<slug>.<lang>.md
    const tr = readTranslationFile(slug, locale);
    if (tr.exists) {
      if (tr.contentMd) contentMd = tr.contentMd;
      if (tr.title) docTitle = tr.title;
    }
  }

  const { intro, tree } = buildDocTree(contentMd);

  const legalDocJsonLd = {
    "@context": "https://schema.org",
    "@type": "LegalDocument",
    name: docTitle,
    headline: docTitle,
    inLanguage: locale,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    datePublished: "2025-06-25",
    dateModified: doc.updatedAt?.toISOString(),
    url: localizedUrl(locale, `/docs/${slug}`),
  };

  return (
    <>
      <JsonLd data={legalDocJsonLd} />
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
    </>
  );
}