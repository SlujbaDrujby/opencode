import { readFileSync } from "node:fs";
import { eq, and } from "drizzle-orm";
import { setRequestLocale } from "next-intl/server";
import { DocShell } from "@/components/doc/DocShell";
import { ClickToy } from "@/components/toy/ClickToy";
import { buildDocTree } from "@/lib/doc-tree";
import { db } from "@/lib/db";
import { documents, translations } from "@/db/schema";

export const dynamic = "force-dynamic";

const REGULATION_PATH = "data/documents/dep49-rdef-2025.md";
const DOC_SLUG = "dep49-rdef-2025";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const frMd = readFileSync(REGULATION_PATH, "utf8");

  let md = frMd;
  let title = "Règlement départemental Enfance-Famille 2025";

  if (locale !== "fr") {
    try {
      const [tr] = await db
        .select({ contentMd: translations.content_md, title: translations.title })
        .from(translations)
        .innerJoin(documents, eq(translations.document_id, documents.id))
        .where(
          and(
            eq(documents.slug, DOC_SLUG),
            eq(translations.lang, locale),
            eq(translations.status, "published"),
          ),
        )
        .limit(1);
      if (tr) {
        md = tr.contentMd;
        title = tr.title;
      }
    } catch {
      // DB unavailable — fall through to French original
    }
  }

  const { intro, tree } = buildDocTree(md);

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">
        <DocShell
          doc={{
            title,
            authority: "Département de Maine-et-Loire",
            effectiveDate: "25/06/2025",
            updatedAt: "2025",
          }}
          intro={intro}
          tree={tree}
          pdfUrl="/documents/DEP49_202507_RDEF.pdf"
          slug={DOC_SLUG}
        />
      </div>

      <ClickToy />
    </div>
  );
}
