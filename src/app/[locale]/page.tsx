import { readFileSync } from "node:fs";
import { setRequestLocale } from "next-intl/server";
import { DocShell } from "@/components/doc/DocShell";
import { ClickToy } from "@/components/toy/ClickToy";
import { buildDocTree } from "@/lib/doc-tree";

export const dynamic = "force-dynamic";

const REGULATION_PATH = "data/documents/dep49-rdef-2025.md";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const md = readFileSync(REGULATION_PATH, "utf8");
  const { intro, tree } = buildDocTree(md);

  return (
    <div className="flex h-full flex-col">
      <header className="relative shrink-0 border-b border-blue-900/20 bg-gradient-to-r from-blue-700 via-sky-600 to-red-600 px-4 py-2.5 text-center">
        <div className="text-xs font-bold uppercase tracking-[0.35em] text-white sm:text-sm">
          République française · Département de Maine-et-Loire
        </div>
      </header>

      <div className="min-h-0 flex-1">
        <DocShell
          doc={{
            title: "Règlement départemental Enfance-Famille 2025",
            authority: "Département de Maine-et-Loire",
            effectiveDate: "25/06/2025",
            updatedAt: "2025",
          }}
          intro={intro}
          tree={tree}
          pdfUrl="/documents/DEP49_202507_RDEF.pdf"
        />
      </div>

      <ClickToy />
    </div>
  );
}
