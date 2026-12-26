import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { Link } from "@/i18n/navigation";
import { alternatesFor } from "@/lib/seo";
import { LISTER_FORMULAIRES, chargerModele } from "@/lib/forms/load";
import { FormulaireLettre } from "@/components/forms/FormulaireLettre";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!LISTER_FORMULAIRES().includes(slug)) return {};
  const t = await getTranslations("forms");
  return {
    title: t(`titres.${slug}`),
    alternates: alternatesFor(locale, `/forms/${slug}`),
  };
}

export default async function FormulairePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  if (!LISTER_FORMULAIRES().includes(slug)) notFound();

  const formsT = await getTranslations("forms");
  const navT = await getTranslations("nav");

  const { modele, blocs, blocsFr, blocsRu, explication, services, langue } = chargerModele(
    slug,
    locale
  );

  // Seule la version francaise peut etre deposee : l'avertissement est imprime
  // dans le document telecharge, pas affiche sur la page.
  return (
    <div className="page-defilement mx-auto h-full max-w-6xl overflow-y-auto px-4 py-8 sm:px-6">
      <nav className="text-xs text-zinc-500 dark:text-zinc-400">
        <Link href="/forms" className="underline">
          {navT("forms")}
        </Link>
      </nav>

      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        {formsT(`titres.${slug}`)}
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-zinc-600 dark:text-zinc-400">
        {formsT("subtitle")}
      </p>

      <section className="mt-8 max-w-4xl">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
          {explication}
        </ReactMarkdown>
      </section>

      <FormulaireLettre
        modele={modele}
        blocs={blocs}
        blocsFr={blocsFr}
        blocsRu={blocsRu}
        services={services}
        locale={locale}
        langueModele={langue}
      />

      <p className="mt-8 text-xs text-zinc-500 dark:text-zinc-400">
        {formsT("legalNote")}{" "}
        <Link href="/docs/dep49-rdef-2025" className="underline">
          {formsT("reglement")}
        </Link>
      </p>
    </div>
  );
}
