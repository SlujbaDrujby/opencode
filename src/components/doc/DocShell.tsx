"use client";

import { isValidElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import type { Components } from "react-markdown";
import { useTranslations } from "next-intl";
import type { DocNode } from "@/lib/doc-tree";
import { walk } from "@/lib/doc-tree";
import { TranslationBanner } from "@/components/TranslationBanner";
import { HEADING_LEVELS, DOC_CONTENT_BOX } from "@/lib/site-config";

export type DocData = {
  title: string;
  authority: string;
  effectiveDate: string | null;
  updatedAt: string;
};

const TOC_MIN_PX = 200;
const TOC_MAX_PX = 400;
const TOC_DEFAULT_PX = 288;
const TOC_WIDTH_KEY = "ef-doc-toc-width";

const docStateKey = (slug?: string) => `ef-doc-state:${slug ?? "main"}`;

const clampTocWidth = (px: number) =>
  Math.min(TOC_MAX_PX, Math.max(TOC_MIN_PX, Math.round(px)));

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node))
    return nodeText(node.props.children);
  return "";
}

function DocImage({ src, alt }: { src?: string | Blob; alt?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const srcStr = typeof src === "string" ? src : src && URL.createObjectURL(src);
  if (!srcStr) return null;

  return (
    <>
      <img
        src={srcStr}
        alt={alt ?? ""}
        onClick={() => setOpen(true)}
        className="my-3 max-w-full cursor-zoom-in rounded border border-zinc-200 dark:border-zinc-800"
      />
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            aria-label={alt ? `Close ${alt}` : "Close"}
            onClick={() => setOpen(false)}
            className="absolute end-4 top-4 flex size-10 items-center justify-center rounded-full bg-zinc-800/80 text-2xl leading-none text-white transition-colors hover:bg-zinc-700"
          >
            &times;
          </button>
          <img
            src={srcStr}
            alt={alt ?? ""}
            onClick={(e) => e.stopPropagation()}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
    </>
  );
}

function isLeadIn(children: ReactNode): boolean {
  const t = nodeText(children).trim();
  if (t.length < 4 || t.length > 64) return false;
  const core = t.replace(/[:：]\s*$/u, "").trimEnd();
  return !!core && !/[\p{P}\p{S}]$/u.test(core);
}

function makeMdComponents(leadClass?: string): Components {
  return {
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
    p: ({ children }) => {
      if (isLeadIn(children)) {
        return (
          <p className="my-0 flex items-start gap-2 font-semibold">
            <span
              aria-hidden
              className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-current opacity-70"
            />
            <span className={leadClass ?? "text-zinc-800 dark:text-zinc-200"}>{children}</span>
          </p>
        );
      }
      return <p className="my-0 whitespace-pre-line leading-relaxed">{children}</p>;
    },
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
    img: DocImage,
  };
}

const mdComponents = makeMdComponents();

function renderBlocks(md: string, components: Components): ReactNode {
  if (!md.trim()) return null;
  const lines = md.split(/\r?\n/);
  const blocks: { text: string[]; gapBefore: number }[] = [];
  let cur: string[] | null = null;
  let gap = 0;

  for (const line of lines) {
    if (line.trim() === "") {
      cur = null;
      gap++;
      continue;
    }
    if (!cur) {
      cur = [];
      blocks.push({ text: cur, gapBefore: gap });
      gap = 0;
    }
    cur.push(line);
  }
  const tailGap = cur ? 0 : gap;

  return (
    <>
      {blocks.map((b, i) => (
        <div key={i}>
          {b.gapBefore > 0 && (
            <div
              aria-hidden
              className="block"
              style={{
                height: `${Math.min(b.gapBefore, 20) * 1.05}em`,
              }}
            />
          )}
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
            {b.text.join("\n")}
          </ReactMarkdown>
        </div>
      ))}
      {tailGap > 0 && (
        <div
          aria-hidden
          className="block"
          style={{
            height: `${Math.min(tailGap, 20) * 1.05}em`,
          }}
        />
      )}
    </>
  );
}

const MD_COMPONENTS_BY_LEVEL: Record<number, Components> = Object.fromEntries(
  Object.entries(HEADING_LEVELS).map(([level, style]) => [
    Number(level),
    makeMdComponents(style.lead),
  ]),
);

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
  const [draggingToc, setDraggingToc] = useState(false);
  const tocShellRef = useRef<HTMLDivElement>(null);
  const tocHandleRef = useRef<HTMLDivElement>(null);
  const tocWidthRef = useRef<number>(TOC_DEFAULT_PX);
  const tocDragRef = useRef({ startX: 0, startWidth: TOC_DEFAULT_PX });
  const pendingScrollId = useRef<string | null>(null);
  const persistTimerRef = useRef<number | null>(null);
  const savedCollapsedRef = useRef<Set<string> | null>(null);
  const restorePendingRef = useRef(false);
  const restoreTopRef = useRef(0);
  const restoreBoxesRef = useRef<Record<string, number>>({});
  const boxScrollsRef = useRef<Record<string, number>>({});

  const persistState = useCallback(
    (collapsedNow: Set<string>) => {
      const root = scrollRef.current;
      const next = {
        collapsed: [...collapsedNow],
        scrollTop: root?.scrollTop ?? 0,
        boxScrolls: boxScrollsRef.current,
      };
      window.localStorage.setItem(docStateKey(slug), JSON.stringify(next));
    },
    [slug],
  );

  const schedulePersist = useCallback(
    (collapsedNow: Set<string>) => {
      if (restorePendingRef.current) return;
      if (persistTimerRef.current !== null) window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = window.setTimeout(() => persistState(collapsedNow), 250);
    },
    [persistState],
  );

  useEffect(
    () => () => {
      if (persistTimerRef.current !== null) window.clearTimeout(persistTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    schedulePersist(collapsed);
  }, [collapsed, schedulePersist]);

  useEffect(() => {
    const rawHash = window.location.hash;
    if (rawHash) {
      let hashId: string | null = null;
      try {
        hashId = decodeURIComponent(rawHash.slice(1)).trim() || null;
      } catch {
        hashId = rawHash.slice(1).trim() || null;
      }
      const validIds = new Set(all.map((n) => n.id));
      if (hashId && validIds.has(hashId)) return;
    }
    const raw = window.localStorage.getItem(docStateKey(slug));
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as {
        collapsed?: string[];
        scrollTop?: number;
        boxScrolls?: Record<string, number>;
      };
      const validIds = new Set(walk(tree).map((n) => n.id));
      if (Array.isArray(saved.collapsed)) {
        const filtered = saved.collapsed.filter((id) => validIds.has(id));
        if (filtered.length) {
          savedCollapsedRef.current = new Set(filtered);
          restorePendingRef.current = true;
          if (typeof saved.scrollTop === "number" && saved.scrollTop > 0) {
            restoreTopRef.current = saved.scrollTop;
          }
          if (saved.boxScrolls && typeof saved.boxScrolls === "object") {
            restoreBoxesRef.current = saved.boxScrolls;
          }
          queueMicrotask(() => setCollapsed(new Set(filtered)));
        }
      }
    } catch {
      // ignore corrupt state
    }
  }, [slug, tree, all]);

  useEffect(() => {
    if (!restorePendingRef.current) return;
    if (!savedCollapsedRef.current) return;
    const same =
      collapsed.size === savedCollapsedRef.current.size &&
      [...collapsed].every((id) => savedCollapsedRef.current!.has(id));
    if (!same) return;
    restorePendingRef.current = false;

    const doRestore = () => {
      const savedTop = restoreTopRef.current;
      if (savedTop > 0 && scrollRef.current) {
        scrollRef.current.scrollTop = savedTop;
      }
      const entries = Object.entries(restoreBoxesRef.current);
      if (entries.length) {
        for (const [id, top] of entries) {
          const node =
            scrollRef.current?.querySelector<HTMLElement>(
              `[data-box-id="${CSS.escape(id)}"]`,
            ) ?? null;
          if (node && top > 0) node.scrollTop = top;
        }
      }
    };

    const restoreSteps: number[] = [];
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(doRestore);
    });
    restoreSteps.push(window.setTimeout(doRestore, 300));
    restoreSteps.push(window.setTimeout(doRestore, 1200));

    const rootEl = scrollRef.current;
    const imgs = rootEl ? Array.from(rootEl.querySelectorAll("img")) : [];
    for (const img of imgs) img.addEventListener("load", doRestore);

    return () => {
      cancelAnimationFrame(raf);
      for (const t of restoreSteps) window.clearTimeout(t);
      for (const img of imgs) img.removeEventListener("load", doRestore);
    };
  }, [collapsed, tree]);

  const toggle = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    pendingScrollId.current = id;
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

  useEffect(() => {
    const resolveHash = (): string | null => {
      const raw = window.location.hash;
      if (!raw) return null;
      let id: string;
      try {
        id = decodeURIComponent(raw.slice(1)).trim();
      } catch {
        id = raw.slice(1).trim();
      }
      if (!id) return null;
      return all.some((n) => n.id === id) ? id : null;
    };

    const jumpById = (id: string) => {
      expandPath(id);
      setTimeout(() => scrollTo(id), 30);
      setTimeout(() => scrollTo(id), 400);
      setTimeout(() => scrollTo(id), 900);
    };

    const id = resolveHash();
    if (id) {
      queueMicrotask(() => jumpById(id));
    }

    const onHashChange = () => {
      const next = resolveHash();
      if (next) jumpById(next);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [all, expandPath, scrollTo]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return all.filter((n) => `${n.title}\n${n.content}`.toLowerCase().includes(q));
  }, [query, all]);

  const applyTocWidth = useCallback((px: number) => {
    const w = clampTocWidth(px);
    tocWidthRef.current = w;
    tocShellRef.current?.style.setProperty("width", `${w}px`);
    tocHandleRef.current?.setAttribute("aria-valuenow", String(w));
  }, []);

  const persistTocWidth = useCallback(() => {
    window.localStorage.setItem(TOC_WIDTH_KEY, String(tocWidthRef.current));
  }, []);

  const resetTocWidth = useCallback(() => {
    window.localStorage.removeItem(TOC_WIDTH_KEY);
    tocWidthRef.current = TOC_DEFAULT_PX;
    tocShellRef.current?.style.removeProperty("width");
    tocHandleRef.current?.setAttribute("aria-valuenow", String(TOC_DEFAULT_PX));
  }, []);

  useEffect(() => {
    const raw = window.localStorage.getItem(TOC_WIDTH_KEY);
    if (!raw) return;
    const px = Number(raw);
    if (Number.isFinite(px)) applyTocWidth(px);
  }, [applyTocWidth]);

  const onTocResizeStart = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      tocDragRef.current = { startX: e.clientX, startWidth: tocWidthRef.current };
      document.body.style.userSelect = "none";
      setDraggingToc(true);
    },
    [],
  );

  const onTocResizeMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingToc) return;
      const rtl = document.documentElement.dir === "rtl";
      const delta = rtl
        ? e.clientX - tocDragRef.current.startX
        : tocDragRef.current.startX - e.clientX;
      applyTocWidth(tocDragRef.current.startWidth + delta);
    },
    [draggingToc, applyTocWidth],
  );

  const onTocResizeEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!draggingToc) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      document.body.style.userSelect = "";
      persistTocWidth();
      setDraggingToc(false);
    },
    [draggingToc, persistTocWidth],
  );

  const onTocResizeKey = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 48 : 24;
      const sign = document.documentElement.dir === "rtl" ? -1 : 1;
      let next: number;
      if (e.key === "ArrowLeft") next = tocWidthRef.current + sign * step;
      else if (e.key === "ArrowRight") next = tocWidthRef.current - sign * step;
      else if (e.key === "Home") next = TOC_MIN_PX;
      else if (e.key === "End") next = TOC_MAX_PX;
      else return;
      e.preventDefault();
      applyTocWidth(next);
      persistTocWidth();
    },
    [applyTocWidth, persistTocWidth],
  );

  useEffect(() => {
    if (!pendingScrollId.current) return;
    const id = pendingScrollId.current;
    pendingScrollId.current = null;
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 330);
    return () => window.clearTimeout(timer);
  });

  const collapsedRef = useRef(collapsed);
  useEffect(() => {
    collapsedRef.current = collapsed;
  }, [collapsed]);

  const onDocScroll = useCallback(() => {
    schedulePersist(collapsedRef.current);
  }, [schedulePersist]);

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
    const level = HEADING_LEVELS[node.level] ?? HEADING_LEVELS[6];
    const indent = level.indent;
    const font = level.font;
    const isPreamble = node.id === (tree[0]?.id ?? "");
    const isLarge = !isPreamble && node.level <= 4;

    if (isPreamble) {
      return (
        <section key={node.id} id={node.id} data-section className="my-12 scroll-mt-2">
          <h2 className={`mb-1 border-s-2 ps-3 text-2xl font-bold text-zinc-900 dark:text-zinc-100 ${level.bar}`}>
            {node.title}
          </h2>
          <div className={`border-s-2 ps-5 ${level.bar}`}>
            <div className="prose prose-zinc dark:prose-invert max-w-none py-3 text-[15px] text-zinc-700 dark:text-zinc-300">
              {renderBlocks(node.content, MD_COMPONENTS_BY_LEVEL[2] ?? mdComponents)}
            </div>
          </div>
        </section>
      );
    }

    if (!isLarge) {
      const content = (
        <div className="prose prose-zinc dark:prose-invert max-w-none text-[15px] text-zinc-700 dark:text-zinc-300">
          {renderBlocks(node.content, MD_COMPONENTS_BY_LEVEL[node.level] ?? mdComponents)}
        </div>
      );
      return (
        <section key={node.id} id={node.id} data-section className={`scroll-mt-2 ${indent}`}>
          <h5 className={`mt-4 mb-1 border-s-2 ps-3 font-semibold text-zinc-900 dark:text-zinc-100 ${font} ${level.bar}`}>
            {node.title}
          </h5>
          {node.content && (
            <div
              className={`ms-2 max-h-[400px] overflow-y-auto rounded border ${DOC_CONTENT_BOX.frame} ${DOC_CONTENT_BOX.bg} p-[15px]`}
              data-box-id={node.id}
              onScroll={(e) => {
                boxScrollsRef.current[node.id] = e.currentTarget.scrollTop;
                schedulePersist(collapsed);
              }}
            >
              {content}
            </div>
          )}
          {node.children.map(renderNode)}
        </section>
      );
    }

    return (
      <section key={node.id} id={node.id} data-section className={`scroll-mt-2 ${indent}`}>
        <button
          type="button"
          onClick={() => toggle(node.id)}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? t("expand") : t("collapse")}
          style={{
            backgroundImage: `url(${level.texture.src})`,
            backgroundRepeat: "repeat",
          }}
          className={`flex w-full items-center gap-2 border-s-2 border-b border-zinc-100 bg-white/95 px-1 py-2.5 text-start backdrop-blur transition-colors hover:bg-zinc-50 dark:border-zinc-800/70 dark:bg-zinc-950/95 dark:hover:bg-zinc-900 ${level.bar}`}
        >
          <span
            className={`shrink-0 text-lg transition-transform duration-300 ${
              isCollapsed ? "text-zinc-400" : "rotate-90"
            }`}
            aria-hidden
          >
            ▸
          </span>
          <span className={`font-semibold text-zinc-900 dark:text-zinc-100 ${font}`}>
            {node.title}
          </span>
        </button>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
            isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className={`border-s-2 py-3 ${level.bar}`}>
{node.content && (
<div className={`ms-2 rounded border ${DOC_CONTENT_BOX.frame} ${DOC_CONTENT_BOX.bg} prose prose-zinc dark:prose-invert max-h-[400px] max-w-none overflow-y-auto p-[15px] text-[15px] text-zinc-700 dark:text-zinc-300`} data-box-id={node.id} onScroll={(e) => {
                  boxScrollsRef.current[node.id] = e.currentTarget.scrollTop;
                  schedulePersist(collapsed);
                }}>
{renderBlocks(node.content, MD_COMPONENTS_BY_LEVEL[node.level] ?? mdComponents)}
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
                HEADING_LEVELS[n.level]?.dot ?? "bg-zinc-400"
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
      <div ref={scrollRef} onScroll={onDocScroll} className="min-w-0 overflow-y-auto">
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
            <div className="prose prose-zinc dark:prose-invert max-w-none pb-6 text-[15px] text-zinc-700 dark:text-zinc-300">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={mdComponents}>
                {intro}
              </ReactMarkdown>
            </div>
          )}

          <div className="space-y-2">{tree.map(renderNode)}</div>
        </div>
      </div>

      <div
        ref={tocShellRef}
        className="relative hidden w-72 shrink-0 border-s border-zinc-200/70 bg-zinc-50/40 lg:block dark:border-zinc-800 dark:bg-zinc-950/40"
      >
        <div
          ref={tocHandleRef}
          role="separator"
          aria-orientation="vertical"
          aria-label={t("toc")}
          aria-valuemin={TOC_MIN_PX}
          aria-valuemax={TOC_MAX_PX}
          aria-valuenow={TOC_DEFAULT_PX}
          tabIndex={0}
          onPointerDown={onTocResizeStart}
          onPointerMove={onTocResizeMove}
          onPointerUp={onTocResizeEnd}
          onPointerCancel={onTocResizeEnd}
          onKeyDown={onTocResizeKey}
          onDoubleClick={resetTocWidth}
          className={`group absolute inset-y-0 -start-1 z-10 flex w-2 cursor-col-resize touch-none items-center justify-center transition-colors hover:bg-sky-500/25 focus-visible:bg-sky-500/40 focus-visible:outline-none ${
            draggingToc ? "bg-sky-500/40" : ""
          }`}
        >
          <span
            aria-hidden
            className="h-12 w-0.5 shrink-0 rounded-full bg-zinc-300 transition-colors group-hover:bg-sky-500 dark:bg-zinc-700"
          />
        </div>
        <aside className="h-full overflow-y-auto p-4">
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
    </div>
  );
}
