"use client";

import { Children, isValidElement, useMemo } from "react";
import type { ReactElement, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import type { Components } from "react-markdown";
import { FinancingChart } from "@/components/chart/FinancingChart";
import { FamilyChart } from "@/components/chart/FamilyChart";
import { PlafondsChart } from "@/components/chart/PlafondsChart";
import {
  ArticleGraph1,
  ArticleGraph2,
  ArticleGraph3,
  ArticleGraph4,
} from "@/components/chart/ArticleCharts";
import {
  ArticleTrace5,
  ArticleTrace6,
  ArticleTrace7,
  ArticleTrace8,
} from "@/components/article/EvidenceTraces";

const WIDGET_MARKER_RE =
  /^::(chart|family|plafonds|graph1|graph2|graph3|graph4|graph5|graph6|graph7|graph8)::\s*$/m;

const articleComponents: Components = {
  img: ({ src, alt }) => (
    <img
      src={typeof src === "string" ? src : undefined}
      alt={alt ?? ""}
      loading="lazy"
      decoding="async"
      className="h-auto w-full rounded-lg border border-zinc-200 shadow-sm dark:border-zinc-800"
    />
  ),
  p: ({ children }) => {
    // Une image seule dans son paragraphe devient une figure avec legende :
    // le alt des figures de l'enquete est deja redige comme une légende.
    const items = Children.toArray(children);
    if (items.length === 1 && isValidElement(items[0])) {
      const props = (items[0] as ReactElement<{ src?: string; alt?: string }>).props;
      if (typeof props.src === "string") {
        return (
          <figure className="mx-0 my-6">
            <a
              href={props.src}
              target="_blank"
              rel="noreferrer"
              className="block cursor-zoom-in"
            >
              {items[0]}
            </a>
            {props.alt ? (
              <figcaption className="mx-auto mt-2 max-w-2xl text-center text-xs text-zinc-500 dark:text-zinc-400">
                {props.alt}
              </figcaption>
            ) : null}
          </figure>
        );
      }
    }
    return <p className="my-4 leading-relaxed">{children}</p>;
  },
  h2: ({ children }) => (
    <h2 className="mt-10 mb-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 mb-3 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
      {children}
    </h3>
  ),
  a: ({ href, children }) => {
    const external = href?.startsWith("http");
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        className="font-medium text-sky-700 underline decoration-sky-300 underline-offset-2 transition-colors hover:text-sky-900 dark:text-sky-300 dark:decoration-sky-700 dark:hover:text-sky-200"
      >
        {children}
      </a>
    );
  },
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
      {children}
    </strong>
  ),
  ul: ({ children }) => (
    <ul className="my-4 list-disc space-y-1.5 ps-6 marker:text-sky-500">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-4 list-decimal space-y-1.5 ps-6 marker:text-sky-500">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-5 rounded-r-lg border-s-2 border-amber-400 bg-amber-50/70 px-4 py-2 text-zinc-700 dark:border-amber-500 dark:bg-amber-950/30 dark:text-zinc-300">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-8 border-zinc-200 dark:border-zinc-800" />,
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-zinc-300 px-3 py-2 text-start font-semibold text-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-zinc-300 px-3 py-2 align-top text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
      {children}
    </td>
  ),
};

function Md({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={articleComponents}
    >
      {children}
    </ReactMarkdown>
  );
}

export function ArticleView({
  title,
  contentMd,
}: {
  title: string;
  contentMd: string;
}) {
  const nodes = useMemo<ReactNode[]>(() => {
    const parts = contentMd.split(WIDGET_MARKER_RE);
    const out: ReactNode[] = [];
    parts.forEach((part, i) => {
      const isMarker = i % 2 === 1;
      if (isMarker) {
        if (part === "chart") {
          out.push(<FinancingChart key={`chart-${i}`} />);
        } else if (part === "family") {
          out.push(<FamilyChart key={`family-${i}`} />);
        } else if (part === "plafonds") {
          out.push(<PlafondsChart key={`plafonds-${i}`} />);
        } else if (part === "graph1") {
          out.push(<ArticleGraph1 key={`graph1-${i}`} />);
        } else if (part === "graph2") {
          out.push(<ArticleGraph2 key={`graph2-${i}`} />);
        } else if (part === "graph3") {
          out.push(<ArticleGraph3 key={`graph3-${i}`} />);
        } else if (part === "graph4") {
          out.push(<ArticleGraph4 key={`graph4-${i}`} />);
        } else if (part === "graph5") {
          out.push(<ArticleTrace5 key={`graph5-${i}`} />);
        } else if (part === "graph6") {
          out.push(<ArticleTrace6 key={`graph6-${i}`} />);
        } else if (part === "graph7") {
          out.push(<ArticleTrace7 key={`graph7-${i}`} />);
        } else if (part === "graph8") {
          out.push(<ArticleTrace8 key={`graph8-${i}`} />);
        }
        return;
      }
      const trimmed = part.trim();
      if (trimmed) {
        out.push(<Md key={`md-${i}`}>{part}</Md>);
      }
    });
    return out;
  }, [contentMd]);

  return (
    <div className="flex h-full flex-col">
      <div className="min-w-0 flex-1 overflow-y-auto">
        <article className="mx-auto max-w-[818px] px-8 pb-16 pt-10 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
          <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-zinc-800">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {title}
            </h1>
          </header>
          {nodes}
        </article>
      </div>
    </div>
  );
}