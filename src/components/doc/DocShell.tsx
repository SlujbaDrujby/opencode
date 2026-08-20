"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { useTranslations } from "next-intl";
import type { DocNode } from "@/lib/doc-tree";
import { walk } from "@/lib/doc-tree";
import { TranslationBanner } from "@/components/TranslationBanner";

export type DocData = {
  title: string;
  authority: string;
  effectiveDate: string | null;
  updatedAt: string;
};

const LEVEL_ACCENT: Record<number, { bar: string; chip: string; guide: string }> = {
  2: {
    bar: "border-sky-400 dark:border-sky-500",
    chip: "bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300",
    guide: "border-sky-200 dark:border-sky-800",
  },
  3: {
    bar: "border-indigo-400 dark:border-indigo-500",
    chip: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300",
    guide: "border-indigo-200 dark:border-indigo-800",
  },
  4: {
    bar: "border-violet-400 dark:border-violet-500",
    chip: "bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300",
    guide: "border-violet-200 dark:border-violet-800",
  },
  5: {
    bar: "border-fuchsia-400 dark:border-fuchsia-500",
    chip: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/60 dark:text-fuchsia-300",
    guide: "border-fuchsia-200 dark:border-fuchsia-800",
  },
  6: {
    bar: "border-amber-400 dark:border-amber-500",
    chip: "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300",
    guide: "border-amber-200 dark:border-amber-800",
  },
};

const LEVEL_INDENT: Record<number, string> = {
  2: "ms-0",
  3: "ms-4",
  4: "ms-8",
  5: "ms-12",
  6: "ms-16",
};

const LEVEL_FONT: Record<number, string> = {
  2: "text-xl",
  3: "text-lg",
  4: "text-base",
  5: "text-sm",
  6: "text-xs",
};

const mdComponents: Components = {
  a: ({ href, children }) => {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className="rounded bg-sky-100/80 px-0.5 font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 transition-colors hover:bg-sky-200/70 hover:text-sky-900 dark:bg-sky-900/40 dark:text-sky-300 dark:decoration-sky-700 dark:hover:bg-sky-900/70 dark:hover:text-sky-200"
      >
        {children}
      </a>
    );
  },
  p: ({ children }) => <p className="my-2.5 leading-relaxed">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
      {children}
    </strong>
  ),
  ul: ({ children }) => (
    <ul className="my-2.5 list-disc space-y-1.5 ps-6 marker:text-sky-500">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2.5 list-decimal space-y-1.5 ps-6 marker:text-sky-500">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 rounded-r-lg border-s-2 border-amber-400 bg-amber-50/70 px-4 py-2 text-zinc-700 dark:border-amber-500 dark:bg-amber-950/30 dark:text-zinc-300">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-4 border-zinc-200 dark:border-zinc-800" />,
};

export function DocShell({
  doc,
  intro,
  tree,
  pdfUrl,
  slug,
}: {
  doc: DocData;
  intro: string;
  tree: DocNode[];
  pdfUrl: string;
  slug?: string;
}) {
  const t = useTranslations("docs.single");
  const all = useMemo(() => walk(tree), [tree]);
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(walk(tree).map((n) => n.id)),
  );
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => setCollapsed(new Set()), []);

  const collapseAll = useCallback(() => {
    setCollapsed(new Set(all.map((n) => n.id)));
  }, [all]);

  const expandPath = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      const parents: string[] = [];
      const find = (nodes: DocNode[]): boolean => {
        for (const n of nodes) {
          if (n.id === id) return true;
          if (find(n.children)) {
            parents.push(n.id);
            return true;
          }
        }
        return false;
      };
      find(tree);
      parents.forEach((p) => next.delete(p));
      next.delete(id);
      return next;
    });
  }, [tree]);

  const scrollTo = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const goTo = useCallback(
    (id: string) => {
      expandPath(id);
      setTimeout(() => scrollTo(id), 30);
    },
    [expandPath, scrollTo],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return all.filter((n) => `${n.title}\n${n.content}`.toLowerCase().includes(q));
  }, [query, all]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { root, rootMargin: "-10% 0px -70% 0px" },
    );
    for (const n of all) {
      const el = document.getElementById(n.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [all]);

  const renderNode = (node: DocNode) => {
    const isCollapsed = collapsed.has(node.id);
    const accent = LEVEL_ACCENT[node.level] ?? LEVEL_ACCENT[6];
    const indent = LEVEL_INDENT[node.level] ?? "ms-16";
    const font = LEVEL_FONT[node.level] ?? "text-sm";
    return (
      <section key={node.id} id={node.id} data-section className={`scroll-mt-2 ${indent}`}>
        <button
          type="button"
          onClick={() => toggle(node.id)}
          aria-expanded={!isCollapsed}
          className={`flex w-full items-center gap-2 border-s-4 border-b border-zinc-100 bg-white/95 px-1 py-2.5 text-start backdrop-blur transition-colors hover:bg-zinc-50 dark:border-zinc-800/70 dark:bg-zinc-950/95 dark:hover:bg-zinc-900 ${accent.bar}`}
        >
          <span
            className={`shrink-0 text-xs transition-transform duration-300 ${
              isCollapsed ? "text-zinc-400" : "rotate-90"
            }`}
            aria-hidden
          >
            ▸
          </span>
          <span
            className={`font-semibold text-zinc-900 dark:text-zinc-100 ${font}`}
          >
            {node.title}
          </span>
          {isCollapsed && (
            <span
              className={`ms-auto shrink-0 rounded-full px-2 py-0.5 text-xs ${accent.chip}`}
            >
              {t("collapsed")}
            </span>
          )}
        </button>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
            isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className={`border-s-2 py-3 ps-5 ${accent.guide}`}>
              {node.content && (
                <div className="prose prose-zinc dark:prose-invert max-w-none text-[15px]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                    {node.content}
                  </ReactMarkdown>
                </div>
              )}
              {node.children.map(renderNode)}
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderToc = (nodes: DocNode[], depth: number) => (
    <div className={depth > 0 ? "ms-2 border-s border-zinc-200 ps-2 dark:border-zinc-800" : undefined}>
      {nodes.map((n) => (
        <div key={n.id}>
          <button
            type="button"
            onClick={() => goTo(n.id)}
            className={`flex w-full items-center gap-2 truncate rounded-md px-2 py-1.5 text-start text-sm transition-colors ${
              active === n.id
                ? "bg-sky-50 font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
            }`}
          >
            <span
              className={`size-2 shrink-0 rounded-full ${
                LEVEL_ACCENT[n.level]?.bar.split(" ")[0]
              }`}
              aria-hidden
            />
            <span className="truncate">{n.title}</span>
          </button>
          {n.children.length > 0 && renderToc(n.children, depth + 1)}
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <TranslationBanner docSlug={slug ?? ""} />
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_auto]">
      <div ref={scrollRef} className="min-w-0 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-8 pb-16 pt-10">
          <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <h1 className="text-3xl font-bold tracking-tight">{doc.title}</h1>
            <p className="mt-2 text-sm text-zinc-500">{doc.authority}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
              {doc.effectiveDate && (
                <span>
                  {t("effective")} {doc.effectiveDate}
                </span>
              )}
              <a href={pdfUrl} target="_blank" rel="noreferrer" className="text-sky-600 hover:underline dark:text-sky-400">
                {t("downloadPdf")} (PDF)
              </a>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={expandAll}
                  className="rounded-md border border-zinc-300 px-2.5 py-0.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  {t("expandAll")}
                </button>
                <button
                  type="button"
                  onClick={collapseAll}
                  className="rounded-md border border-zinc-300 px-2.5 py-0.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  {t("collapseAll")}
                </button>
              </span>
            </div>
            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">{t("translationNote")}</p>
          </header>

          {intro && (
            <div className="prose prose-zinc dark:prose-invert max-w-none pb-6 text-[15px]">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                {intro}
              </ReactMarkdown>
            </div>
          )}

          <div className="space-y-2">{tree.map(renderNode)}</div>
        </div>
      </div>

      <aside className="hidden w-72 shrink-0 overflow-y-auto border-s border-zinc-200/70 bg-zinc-50/40 p-4 lg:block dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        {query ? (
          <div className="mt-3 space-y-1">
            <p className="text-xs text-zinc-400">
              {t("results", { count: String(results.length) })}
            </p>
            {results.slice(0, 30).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => goTo(n.id)}
                className="block w-full truncate rounded-md px-2 py-1.5 text-start text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                {n.title}
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
              {t("toc")}
            </p>
            <div className="mt-1 max-h-[calc(100vh-16rem)] space-y-1 overflow-y-auto">
              {renderToc(tree, 0)}
            </div>
          </div>
        )}

        <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <p className="text-xs text-zinc-400">{t("updated")}: {doc.updatedAt}</p>
        </div>
      </aside>
      </div>
    </div>
  );
}
