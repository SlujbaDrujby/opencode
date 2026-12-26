"use client";

import { useMemo } from "react";
import { useMessages } from "next-intl";
import { ChartCard } from "@/components/chart/ArticleCharts";

/**
 * Технические следы публикации регламента — те же карточки, что и у графиков
 * (единый метод оформления статьи), но вместо холста — моноширинный блок с
 * дословным ответом сервера, содержимым robots.txt, списком снимков архива и
 * контрольной суммой файла.
 *
 * Данные не пересказ, а копия зафиксированного: HTTP-заголовки прямого запроса
 * к файлу, файл robots.txt сайта департамента, состояние Wayback Machine и
 * SHA-256 контрольного экземпляра PDF.
 */

const RU_FALLBACK: Record<string, string> = {
  e5Title: "Разговор с сервером: ответ на запрос файла регламента",
  e5Note:
    "Ответ 200 и строка X-Robots-Tag: noindex, nofollow — прямое указание поисковым системам файл не индексировать. Проверка 28.08.2026 и повторная 27.09.2026: заголовок неизменён, файл не изменился.",
  e6Title: "Файл robots.txt сайта департамента: путь к регламенту в нём не запрещён",
  e6Note:
    "В robots.txt нет ни одной строки про DEP49_202507_RDEF.pdf: запрет на индексацию стоит не здесь, а в ответе самого сервера на файл (панель выше).",
  e7Title: "Интернет-архив (Wayback Machine): что сохранено, а что нет",
  e7Row1: "Файл регламента 2025 (DEP49_202507_RDEF.pdf)",
  e7Row2: "Страница-портал «enfance-et-famille»",
  e7Row3: "Корень сайта maine-et-loire.fr",
  e7Yes: "есть снимок (2026-08-03)",
  e7No: "нет ни одного снимка",
  e7Note:
    "Действующий текст регламента не сохранён ни одним архивом: в архиве нет ссылки, ведущей на файл.",
  e8Title: "Контрольный экземпляр: как отличить настоящий файл от «поправленного»",
  e8Name: "Имя копии",
  e8Size: "Размер",
  e8Sum: "Контрольная сумма (SHA-256)",
  e8Note:
    "Если департамент после запроса «переопубликует» документ или изменит его, сличение этой суммы мгновенно покажет: это другой или изменённый файл.",
};

function useEvidenceDict() {
  const messages = useMessages() as { evidence?: Record<string, string> };
  const dict = useMemo(
    () => ({ ...RU_FALLBACK, ...(messages.evidence ?? {}) }),
    [messages],
  );
  return useMemo(
    () => (key: string): string => dict[key] ?? RU_FALLBACK[key] ?? key,
    [dict],
  );
}

function CodeBlock({ text }: { text: string }) {
  return (
    <pre className="mx-4 my-4 overflow-x-auto rounded-lg border border-zinc-800 bg-black/50 p-4 font-mono text-[11px] leading-relaxed text-zinc-300 sm:mx-5 sm:text-xs">
      {text}
    </pre>
  );
}

const HEADERS = [
  "$ HEAD /fileadmin/Departement/Professionnels-du-social/DEP49_202507_RDEF.pdf",
  "Host: www.maine-et-loire.fr",
  "",
  "HTTP/1.1 200 OK",
  "X-Robots-Tag: noindex, nofollow",
  "Content-Type: application/pdf",
  "Content-Length: 2617529",
  "Last-Modified: Tue, 09 Sep 2025 10:17:50 GMT",
  "Cache-Control: public; max-age=604800",
  "Date: Sun, 27 Sep 2026 11:14:47 GMT",
].join("\n");

const ROBOTS = [
  "User-agent: *",
  "Disallow: /typo3/",
  "Disallow: /typo3_src/",
  "Disallow: /fileadmin/_temp_/",
  "Sitemap: https://www.maine-et-loire.fr/?sitemap=pages&type=1533906435",
  "Sitemap: https://www.maine-et-loire.fr/?sitemap=actualites&type=1533906435&cHash=30d1d70ff44eb5ad1cafb0b18a7d1a39",
  "Sitemap: https://www.maine-et-loire.fr/?sitemap=communiques&type=1533906435&cHash=fdcfc6676ad0310d7e61ac11cfcfce4c",
].join("\n");

const SHA256 =
  "7998995615435DBFCAEF8B3A0515F31A9FB316CD89DFAC68DAEDA49A053A5047";

/** Панель 5. HTTP-заголовки прямого запроса к файлу. */
export function ArticleTrace5() {
  const t = useEvidenceDict();
  return (
    <ChartCard title={t("e5Title")} note={t("e5Note")} height="auto">
      <CodeBlock text={HEADERS} />
    </ChartCard>
  );
}

/** Панель 6. Файл robots.txt сайта департамента. */
export function ArticleTrace6() {
  const t = useEvidenceDict();
  return (
    <ChartCard title={t("e6Title")} note={t("e6Note")} height="auto">
      <CodeBlock text={ROBOTS} />
    </ChartCard>
  );
}

/** Панель 7. Состояние интернет-архива. */
export function ArticleTrace7() {
  const t = useEvidenceDict();
  const rows: Array<[string, string, boolean]> = [
    [t("e7Row1"), t("e7No"), false],
    [t("e7Row2"), t("e7No"), false],
    [t("e7Row3"), t("e7Yes"), true],
  ];
  return (
    <ChartCard title={t("e7Title")} note={t("e7Note")} height="auto">
      <table className="mx-4 my-4 w-[calc(100%-2rem)] border-collapse text-left text-xs leading-relaxed sm:mx-5 sm:w-[calc(100%-2.5rem)]">
        <tbody>
          {rows.map(([label, value, ok]) => (
            <tr key={label} className="border-t border-zinc-800 first:border-t-0">
              <td className="py-2.5 pr-4 align-top font-mono text-[11px] text-zinc-300 sm:text-xs">
                {label}
              </td>
              <td
                className={
                  "py-2.5 text-right align-top whitespace-nowrap font-semibold " +
                  (ok ? "text-emerald-400" : "text-red-400")
                }
              >
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ChartCard>
  );
}

/** Панель 8. Контрольный экземпляр и его контрольная сумма. */
export function ArticleTrace8() {
  const t = useEvidenceDict();
  const text = [
    `${t("e8Name")}:  DEP49_202507_RDEF_evidence.pdf`,
    `${t("e8Size")}:  2 617 529`,
    `${t("e8Sum")}:`,
    SHA256,
  ].join("\n");
  return (
    <ChartCard title={t("e8Title")} note={t("e8Note")} height="auto">
      <CodeBlock text={text} />
    </ChartCard>
  );
}
