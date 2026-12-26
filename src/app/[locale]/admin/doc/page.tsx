import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getSessionUser } from "@/lib/session";
import { DocEditor } from "@/components/admin/DocEditor";
import { locales } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { readDocFile } from "@/lib/document-file";
import { readTranslationFile } from "@/lib/translation-file";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const DOC_SLUG = "dep49-rdef-2025";

export default async function AdminDocPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) {
    redirect(`/${locale}/login`);
  }
  if (user.role !== "admin") {
    notFound();
  }

  const doc = readDocFile(DOC_SLUG);
  if (!doc.exists) notFound();

  const languages = locales.filter((l) => l !== "fr");
  const data = {
    frTitle: "Règlement départemental Enfance-Famille 2025",
    frMd: doc.contentMd,
    translations: languages.map((l) => {
      const tr = readTranslationFile(DOC_SLUG, l);
      return {
        lang: l,
        title: tr.title,
        contentMd: tr.contentMd,
        status: tr.exists ? "published" : "missing",
        updatedAt: tr.updatedAt?.toISOString() ?? null,
      };
    }),
  };

  return (
    <div className="h-full overflow-y-auto bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-sky-500 hover:text-sky-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-sky-500 dark:hover:text-sky-400"
        >
          <span aria-hidden>←</span> Retour au site
        </Link>
        <DocEditor
          slug={DOC_SLUG}
          frTitle={data.frTitle}
          frMd={data.frMd}
          translations={data.translations}
        />
      </div>
    </div>
  );
}