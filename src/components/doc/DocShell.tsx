"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useTranslations } from "next-intl";
import type { DocNode } from "@/lib/doc-tree";
import { walk } from "@/lib/doc-tree";

export type DocData = {
  title: string;
  authority: string;
  effectiveDate: string | null;
  updatedAt: string;
};

export function DocShell({
  doc,
  intro,
  tree,
  pdfUrl,
}: {
  doc: DocData;
  intro: string;
  tree: DocNode[];
  pdfUrl: string;
}) {
  const t = useTranslations("docs.single");
  const all = useMemo(() => walk(tree), [tree]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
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

  const expandPath = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      const map = new Map<string, DocNode>();
      const parents: string[] = [];
      const find = (nodes: DocNode[]): boolean => {
        for (const n of nodes) {
          map.set(n.id, n);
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
    return (
      <section key={node.id} id={node.id} data-section className="scroll-mt-2">
        <button
          type="button"
          onClick={() => toggle(node.id)}
          className="sticky top-0 z-10 flex w-full items-center gap-2 border-b border-zinc-200 bg-white/95 px-1 py-2.5 text-start backdrop-blur transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/95 dark:hover:bg-zinc-900"
        >
          <span
            className={`shrink-0 text-xs text-zinc-400 transition-transform ${
              isCollapsed ? "" : "rotate-90"
            }`}
            aria-hidden
          >
            ▸
          </span>
          <span
            className={`font-semibold text-zinc-900 dark:text-zinc-100 ${
              node.level === 2
                ? "text-lg"
                : node.level === 3
                  ? "text-base"
                  : "text-sm"
            }`}
          >
            {node.title}
          </span>
          {isCollapsed && <span className="text-xs text-zinc-400">{t("collapsed")}</span>}
        </button>

        {!isCollapsed && (
          <div className="py-3">
            {node.content && (
              <div className="prose prose-zinc dark:prose-invert max-w-none text-[15px] leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{node.content}</ReactMarkdown>
              </div>
            )}
            {node.children.map(renderNode)}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_auto]">
      <div ref={scrollRef} className="min-w-0 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-8 pb-16 pt-10">
          <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <h1 className="text-2xl font-bold tracking-tight">{doc.title}</h1>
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
            </div>
            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">{t("translationNote")}</p>
          </header>

          {intro && (
            <div className="prose prose-zinc dark:prose-invert max-w-none pb-6 text-[15px]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{intro}</ReactMarkdown>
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
          <div className="mt-3 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
              {t("toc")}
            </p>
            {tree.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => goTo(n.id)}
                className={`block w-full truncate rounded-md px-2 py-1.5 text-start text-sm transition-colors ${
                  active === n.id
                    ? "bg-sky-50 font-medium text-sky-700 dark:bg-sky-950 dark:text-sky-300"
                    : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                }`}
              >
                {n.title}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <p className="text-xs text-zinc-400">{t("updated")}: {doc.updatedAt}</p>
        </div>
      </aside>
    </div>
  );
}
