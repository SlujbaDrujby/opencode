import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function DocsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("nav");

  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">{t("docs")}</h1>
      <p className="mt-4 text-zinc-600 dark:text-zinc-400">
        База документов появится в фазе 2: регламенты департаментов, законы
        Франции, международные конвенции — с поиском и проверкой источников.
      </p>
    </div>
  );
}
