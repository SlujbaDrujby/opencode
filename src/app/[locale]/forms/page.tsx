import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { alternatesFor } from "@/lib/seo";
import { LISTER_FORMULAIRES } from "@/lib/forms/load";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("nav");
  return {
    title: t("forms"),
    alternates: alternatesFor(locale, "/forms"),
  };
}

export default async function FormsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const navT = await getTranslations("nav");
  const formsT = await getTranslations("forms");

  const ids = LISTER_FORMULAIRES();

  return (
    <div className="page-defilement mx-auto h-full max-w-6xl overflow-y-auto px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{navT("forms")}</h1>
      <p className="mt-2 max-w-3xl text-sm text-zinc-600 dark:text-zinc-400">
        {formsT("indexIntro")}
      </p>

      <ul className="mt-6 space-y-3">
        {ids.map((id) => (
          <li key={id}>
            <Link
              href={`/forms/${id}` as never}
              className="block rounded-xl border border-zinc-200 p-4 transition-colors hover:border-sky-400 hover:bg-sky-50/40 dark:border-zinc-800 dark:hover:border-sky-700 dark:hover:bg-sky-950/20"
            >
              <span className="font-medium">{formsT(`titres.${id}`)}</span>
              <span className="mt-1 block text-xs text-zinc-600 dark:text-zinc-400">
                {formsT("indexResume")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
