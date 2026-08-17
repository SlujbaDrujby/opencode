import { desc, eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { changelog, documents } from "@/db/schema";

const eventLabels: Record<string, { text: string; cls: string }> = {
  created: { text: "+", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
  updated: { text: "~", cls: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
};

export async function ChangelogPanel() {
  const t = await getTranslations("changelog");

  let rows: Array<{
    slug: string;
    title: string;
    authority: string | null;
    event: string;
    createdAt: Date;
  }> = [];

  try {
    rows = await db
      .select({
        slug: documents.slug,
        title: documents.title,
        authority: documents.authority,
        event: changelog.event,
        createdAt: changelog.created_at,
      })
      .from(changelog)
      .innerJoin(documents, eq(changelog.document_id, documents.id))
      .orderBy(desc(changelog.created_at))
      .limit(10);
  } catch {
    // Database not available
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {t("title")}
        </h2>
        <Link
          href="/docs"
          className="text-xs text-sky-600 hover:underline dark:text-sky-400"
        >
          {t("seeAll")}
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">{t("empty")}</p>
      ) : (
        <ul className="space-y-1">
          {rows.map((row) => {
            const label = eventLabels[row.event] ?? eventLabels.created;
            return (
              <li key={`${row.slug}-${row.createdAt.getTime()}`}>
                <Link
                  href={`/docs/${row.slug}`}
                  className="block rounded-lg px-2 py-2.5 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${label.cls}`}
                    >
                      {label.text}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {row.title}
                      </span>
                      <span className="block truncate text-xs text-zinc-500">
                        {row.authority}
                      </span>
                    </span>
                  </span>
                  <time
                    dateTime={row.createdAt.toISOString()}
                    className="mt-1 block ps-7 text-[11px] text-zinc-400"
                  >
                    {row.createdAt.toLocaleDateString("fr-FR")}
                  </time>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
