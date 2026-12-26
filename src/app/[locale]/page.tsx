import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { ArticleView } from "@/components/article/ArticleView";
import { EDITABLE_SOURCE_LANG, resolveContent } from "@/lib/content-lang";
import { alternatesFor, SITE_URL, localizedUrl } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

const ARTICLE_SLUG = "article-enfance-famille-2025";
const SOURCE_LANG = EDITABLE_SOURCE_LANG;

const FALLBACK_TITLE: Record<string, string> = {
  fr: "Règlement Enfance-Famille 2025 : l'aide existe, même si on la tait",
  ru: "Регламент Enfance-Famille 2025: помощь существует, хотя о ней молчат",
};

function articleTitleOf(lang: string, title: string): string {
  return title || FALLBACK_TITLE[lang] || FALLBACK_TITLE.ru;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const article = resolveContent(ARTICLE_SLUG, locale, SOURCE_LANG);
  return {
    title: { absolute: `${articleTitleOf(article.lang, article.title)} — Enfance-Famille` },
    alternates: alternatesFor(locale),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const article = resolveContent(ARTICLE_SLUG, locale, SOURCE_LANG);
  const md = article.contentMd;
  const articleTitle = articleTitleOf(article.lang, article.title);

  const siteUrl = localizedUrl(locale);

  const webSiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Enfance-Famille 49",
    url: siteUrl,
    inLanguage: locale,
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "GovernmentOrganization",
    "@id": `${SITE_URL}/#organization`,
    name: "Département de Maine-et-Loire",
    url: SITE_URL,
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    name: articleTitle,
    headline: articleTitle,
    inLanguage: locale,
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    dateModified: article.updatedAt?.toISOString(),
    url: siteUrl,
    about: "Aides financières aux familles - Règlement départemental Enfance-Famille 2025",
  };

  return (
    <div className="flex h-full flex-col">
      <JsonLd data={organizationJsonLd} />
      <JsonLd data={webSiteJsonLd} />
      <JsonLd data={articleJsonLd} />
      <div className="min-h-0 flex-1">
        <ArticleView title={articleTitle} contentMd={md} />
      </div>
    </div>
  );
}