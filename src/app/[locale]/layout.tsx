import type { Metadata } from "next";
import {
  Noto_Sans,
  Noto_Sans_Arabic,
  Noto_Sans_Armenian,
  Noto_Sans_Ethiopic,
  Noto_Sans_Georgian,
} from "next/font/google";
import { eq } from "drizzle-orm";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { isRtl } from "@/i18n/routing";
import type { CSSProperties } from "react";
import { FONT_VARS, DOC_BOX_VARS, DOC_LINE_VARS, BOX_VARS_INLINE } from "@/lib/site-config";
import { SITE_URL, alternatesFor, localizedUrl, ogLocale } from "@/lib/seo";
import { ColorTuner } from "@/components/ColorTuner";
import { Header } from "@/components/Header";
import { getSessionUser } from "@/lib/session";
import { flattenMessages } from "@/lib/i18n-flat";
import { EditBar } from "@/components/edit/EditBar";
import { db } from "@/lib/db";
import { i18nOverrides } from "@/db/schema";
import "../globals.css";

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin", "cyrillic", "greek"],
});

const notoSansArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
});

const notoSansEthiopic = Noto_Sans_Ethiopic({
  variable: "--font-noto-ethiopic",
  subsets: ["ethiopic"],
});

const notoSansGeorgian = Noto_Sans_Georgian({
  variable: "--font-noto-georgian",
  subsets: ["georgian"],
});

const notoSansArmenian = Noto_Sans_Armenian({
  variable: "--font-noto-armenian",
  subsets: ["armenian"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages: { meta?: { title?: string; description?: string } } = (
    await import(`../../messages/${locale}.json`)
  ).default;

  const siteTitle = messages.meta?.title ?? "Enfance-Famille";
  const description = messages.meta?.description;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: siteTitle,
      template: `%s — ${siteTitle}`,
    },
    description,
    alternates: alternatesFor(locale),
    openGraph: {
      siteName: "Enfance-Famille 49",
      title: siteTitle,
      description,
      url: localizedUrl(locale),
      locale: ogLocale(locale),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: siteTitle,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = (await import(`../../messages/${locale}.json`)).default;

  const sessionUser = await getSessionUser();
  const isAdmin = sessionUser?.role === "admin";
  let editorFrFlat: Record<string, string> = {};
  const editorOverrides: Record<string, string> = {};
  if (isAdmin) {
    const frMessages = (await import(`../../messages/fr.json`)).default;
    editorFrFlat = flattenMessages(frMessages);
    try {
      const rows = await db
        .select({ key: i18nOverrides.key, value: i18nOverrides.value })
        .from(i18nOverrides)
        .where(eq(i18nOverrides.locale, locale));
      for (const r of rows) editorOverrides[r.key] = r.value;
    } catch {
      // DB unreachable: editor still works, just without override badges.
    }
  }

  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={isRtl[locale as keyof typeof isRtl] ? "rtl" : "ltr"}
      style={{ ...FONT_VARS, ...DOC_BOX_VARS, ...DOC_LINE_VARS } as CSSProperties}
      className={`${notoSans.variable} ${notoSansArabic.variable} ${notoSansEthiopic.variable} ${notoSansGeorgian.variable} ${notoSansArmenian.variable} h-full antialiased`}
    >
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: BOX_VARS_INLINE,
          }}
        />
      </head>
      <body className="h-full overflow-hidden">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <div className="flex h-full flex-col">
            <Header />
            <main className="min-h-0 min-w-0 flex-1">{children}</main>
          </div>
          {isAdmin && (
            <EditBar
              locale={locale}
              frFlat={editorFrFlat}
              overrides={editorOverrides}
            />
          )}
          {isAdmin && <ColorTuner />}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
