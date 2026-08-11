import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeroSceneClient } from "@/components/three/HeroSceneClient";
import { SidePanel } from "@/components/SidePanel";
import { ChangelogPanel } from "@/components/ChangelogPanel";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("hero");

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0 overflow-y-auto">
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-sky-100 via-indigo-50 to-white dark:from-indigo-950 dark:via-zinc-950 dark:to-zinc-950" />
          <HeroSceneClient />

          <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 py-24 text-center">
            <span className="mb-6 rounded-full border border-sky-200 bg-white/60 px-4 py-1.5 text-sm text-sky-700 backdrop-blur dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              {t("badge")}
            </span>

            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-zinc-950 dark:text-white sm:text-5xl">
              {t("title")}
            </h1>

            <p className="mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-300">
              {t("subtitle")}
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/assistant"
                className="rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition-transform hover:scale-[1.02]"
              >
                {t("ctaAssistant")}
              </Link>
              <Link
                href="/docs"
                className="rounded-xl border border-zinc-300 bg-white/70 px-6 py-3.5 text-base font-semibold text-zinc-900 backdrop-blur transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-white dark:hover:bg-zinc-900"
              >
                {t("ctaDocs")}
              </Link>
              <Link
                href="/forms"
                className="rounded-xl border border-zinc-300 bg-white/70 px-6 py-3.5 text-base font-semibold text-zinc-900 backdrop-blur transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-white dark:hover:bg-zinc-900"
              >
                {t("ctaForms")}
              </Link>
            </div>
          </div>
        </section>
      </div>

      <SidePanel>
        <ChangelogPanel />
      </SidePanel>
    </div>
  );
}
