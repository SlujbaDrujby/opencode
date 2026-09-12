import { setRequestLocale } from "next-intl/server";
import { DocShell } from "@/components/doc/DocShell";
import { buildDocTree } from "@/lib/doc-tree";
import { readDocFile } from "@/lib/document-file";
import { readTranslationFile } from "@/lib/translation-file";

export const dynamic = "force-dynamic";

const DOC_SLUG = "dep49-rdef-2025";
const PDF_URL =
  "https://www.maine-et-loire.fr/fileadmin/Departement/Professionnels-du-social/DEP49_202507_RDEF.pdf";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Канонический FR живёт на диске, data/documents/<slug>.md (на сервере —
  // writable volume, правки через /admin/doc записываются в файл).
  const doc = readDocFile(DOC_SLUG);

  let md = doc.contentMd;
  let docTitle = "Règlement départemental Enfance-Famille 2025";

  if (!doc.exists) {
    md = "# Règlement départemental Enfance-Famille 2025\n\nApprouvé par délibération n° 2025_06_CD_0078 du Conseil départemental, le 25 juin 2025.";
  }

  if (locale !== "fr") {
    // Переводы хранятся на диске, по одному файлу на язык —
    // data/translations/<slug>.<lang>.md (на сервере монтируется writable volume).
    // Файл существует -> показываем, нет -> канонический французский текст.
    const tr = readTranslationFile(DOC_SLUG, locale);
    if (tr.exists) {
      if (tr.contentMd) md = tr.contentMd;
      if (tr.title) docTitle = tr.title;
    }
  }

  const { intro, tree } = buildDocTree(md);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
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
          pdfUrl={PDF_URL}
          slug={DOC_SLUG}
        />
      </div>
    </div>
  );
}