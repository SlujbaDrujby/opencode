import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { locales, type Locale } from "@/i18n/routing";
import { readDocFile } from "@/lib/document-file";

const ROUTES = ["", "/docs", "/docs/dep49-rdef-2025", "/forum"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const docFile = readDocFile("dep49-rdef-2025");
  const lastModified = docFile.updatedAt ?? new Date();

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    for (const route of ROUTES) {
      const lang = locale as Locale;
      const prefix = lang === "fr" ? "" : `/${lang}`;
      const url = `${SITE_URL}${prefix}${route}`;
      entries.push({
        url,
        lastModified,
        changeFrequency: route === "/forum" ? "weekly" : "monthly",
        priority:
          route === "" ? 1 : route === "/docs/dep49-rdef-2025" || route === "/docs" ? 0.8 : 0.5,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [
              l,
              `${SITE_URL}${l === "fr" ? "" : `/${l}`}${route}`,
            ]),
          ),
        },
      });
    }
  }
  return entries;
}