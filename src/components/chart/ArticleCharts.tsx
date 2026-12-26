"use client";

import { useEffect, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  type ChartConfiguration,
  type ChartOptions,
} from "chart.js";
import { useLocale, useMessages } from "next-intl";
import {
  applyChartDefaults,
  CHART_AXIS,
  CHART_COLORS,
  CHART_GRID,
  CHART_TICK,
  chartFont,
} from "./chartTheme";

/**
 * Нативные графики статьи (замена растровым PNG из matplotlib).
 *
 * Общий метод: одна карточка (ChartCard), один движок (Chart.js), один
 * словарь (namespace «artgraph» с русским запасным вариантом). Подписи —
 * настоящий текст, поэтому он резкий на любом масштабе и на любом экране.
 */

const GRID = CHART_GRID;
const AXIS = CHART_AXIS;
const TICK = CHART_TICK;
const COLORS = CHART_COLORS;

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
);

/* ------------------------------------------------------------------ */
/* Общая карточка                                                     */
/* ------------------------------------------------------------------ */

type LegendItem = {
  color: string;
  name: string;
  desc?: string;
};

export function ChartCard({
  title,
  subtitle,
  legend,
  height = 360,
  children,
  note,
  sources,
}: {
  title: string;
  subtitle?: string;
  legend?: LegendItem[];
  /** Высота области содержимого; "auto" — по содержимому (текстовые панели). */
  height?: number | "auto";
  children: ReactNode;
  note?: string;
  sources?: string;
}) {
  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-lg shadow-black/30">
      <div className="px-5 pt-5 sm:px-6">
        <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
        {subtitle ? (
          <p className="mt-1 text-sm leading-relaxed text-zinc-400">{subtitle}</p>
        ) : null}

        {legend && legend.length > 0 ? (
          <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {legend.map((item) => (
              <li key={item.name + (item.desc ?? "")} className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 inline-block h-3 w-3 shrink-0 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
                <p className="text-xs leading-relaxed text-zinc-400">
                  <span className="font-semibold text-zinc-200">{item.name}</span>
                  {item.desc ? ` — ${item.desc}` : ""}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div
        className={height === "auto" ? "relative mt-2" : "relative mt-4 px-2"}
        style={height === "auto" ? undefined : { height }}
      >
        {children}
      </div>

      {note ? (
        <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-400 sm:px-6">
          {note}
        </p>
      ) : null}

      {sources ? (
        <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-500 sm:px-6">
          {sources}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Словарь                                                            */
/* ------------------------------------------------------------------ */

const RU_FALLBACK: Record<string, string> = {
  // График 1
  g1Title: "Деньги на детей в Мен-и-Луаре: структура расходов по видам поддержки",
  g1Subtitle: "Вся защита детства против прямых выплат детям в родных семьях",
  g1LabelPlaced: "Размещение детей вне семьи и вся защита детства (2024)",
  g1LabelAid: "Прямые выплаты детям в родных семьях (2025)",
  g1Axis: "млн € в год",
  g1Note:
    "«Размещение» — учреждения, приёмные семьи и устройство детей вне семьи. Оно поглощает почти всё: прямые выплаты детям, которые живут с родителями, — это 1,5 % всей суммы.",
  g1Sources:
    "Источники: официальный финансовый отчёт департамента Мен-и-Луары (заседание совета 29 июня 2026 года, стр. 872-873) — прямые выплаты 2 593 363 € за 2025 год, 2 393 ребёнка в семьях; расходы на защиту детства 174,5 млн € за 2024 год; открытые данные DREES (оценка: около 80 % средств служб защиты детства уходит на размещение вне семьи).",

  // График 2
  g2Title: "Сколько департамент тратит на ребёнка в год: разместить или поддержать дома",
  g2Subtitle: "Высоты прямо пропорциональны суммам",
  g2LabelPlaced: "Ребёнок размещён вне семьи (его изъяли у родителей)",
  g2LabelAvg: "Ребёнок живёт дома: в среднем «на всех» из 2,6 млн €",
  g2LabelMax: "Ребёнок живёт дома: максимум по регламенту (RDEF)",
  g2Axis: "€ в год",
  g2Note:
    "«В среднем на всех» = 2,59 млн € прямых выплат поделить на 2 393 ребёнка, живущих в семьях. «Максимум по регламенту» = 4 выплаты по 100 € и 3 экстренных по 85 €, то есть 655 € в год.",
  g2Sources:
    "Источники: финансовый отчёт департамента (заседание совета 29 июня 2026 года, стр. 872-873); RDEF Enfance-Famille 2025 (стр. 32-33) — годовой лимит 655 € на ребёнка; оценки стоимости размещения — DREES и административные счета департамента.",

  // График 3
  g3Title: "Статья «Экстренные выплаты» (secours): бюджет урезается",
  g3Subtitle: "Запланировано и фактически выплачено, 2022–2026",
  g3LabelPlan: "Запланировано",
  g3LabelFact: "Фактически выплачено",
  g3YearPlan: "2026 (план)",
  g3Axis: "тыс. € в год",
  g3Note:
    "На 2026 год статья урезана на 13 % — с 585,2 тыс. € (2025) до 508,5 тыс. €, хотя число семей в нужде растёт.",
  g3Sources:
    "Источник: бюджеты и административные счета департамента Мен-и-Луары, статья экстренных выплат (secours exceptionnel), 2022–2026. 2026 год — запланированные суммы; фактические выплаты за 2026 год ещё не закрыты.",

  // График 4
  g4Title: "Отношение уровня бедности к помощи, выплачиваемой семьям",
  g4Subtitle: "Один родитель с одним ребёнком: порог бедности, RSA и месячный максимум помощи",
  g4LabelPoverty: "Порог бедности (семья с ребёнком)",
  g4LabelRsa: "Сумма RSA (потолок месячной помощи)",
  g4LabelMin: "Минимальный уровень помощи для семьи с доходом ниже RSA",
  g4Axis: "€ в месяц",
  g4AxisPct: "Уровень бедности",
  g4Note:
    "Потолок помощи на ребёнка (655 € в год = 54,58 € в месяц) — это 3,1 % порога бедности и 5,6 % суммы RSA для одинокого родителя с одним ребёнком. Превышение базовых лимитов возможно только через комиссию ad-hoc.",
  g4Sources:
    "Источники: порог бедности INSEE 2024 (60 % медианного дохода) для семьи из двоих — 1,3 единицы потребления: 1 738,10 € в месяц; RSA с 01.04.2026 (CAF) для одинокого родителя с одним ребёнком: 977,54 € в месяц; месячный максимум помощи департамента: 655 € в год = 54,58 € в месяц (RDEF 2025, стр. 32-33).",
};

function useArticleDict() {
  const messages = useMessages() as { artgraph?: Record<string, string> };
  const dict = useMemo(
    () => ({ ...RU_FALLBACK, ...(messages.artgraph ?? {}) }),
    [messages],
  );
  return useMemo(
    () => (key: string): string => dict[key] ?? RU_FALLBACK[key] ?? key,
    [dict],
  );
}

/* ------------------------------------------------------------------ */
/* Общие части графика                                                */
/* ------------------------------------------------------------------ */

const LABEL_FALLBACK = "#e2e8f0";

/**
 * Цвет подписи — цвет самого столбика. У набора данных краска задана либо
 * одной строкой (одна на серию), либо массивом по столбикам: во втором
 * случае берём краску именно этого столбика (иначе строка вида «#a,#b»
 * недействительна, и подпись выходит чёрной на тёмной теме).
 */
function barColor(dataset: { backgroundColor?: unknown }, index: number): string {
  const bg = dataset.backgroundColor;
  if (typeof bg === "string") return bg;
  if (Array.isArray(bg) && typeof bg[index] === "string") return bg[index] as string;
  return LABEL_FALLBACK;
}

/** Подписи значений над столбиками. */
function makeValueLabels(format: (n: number) => string) {
  return {
    id: "articleValueLabels",
    afterDatasetsDraw(chart: Chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.font = chartFont(700);
      for (const d of chart.data.datasets) {
        if (d.hidden) continue;
        const meta = chart.getDatasetMeta(chart.data.datasets.indexOf(d));
        for (let i = 0; i < meta.data.length; i += 1) {
          const raw = d.data?.[i] as number | null | undefined;
          if (raw === null || raw === undefined || Number.isNaN(Number(raw))) continue;
          const pt = meta.data[i] as unknown as { x: number; y: number };
          ctx.fillStyle = barColor(d, i);
          ctx.fillText(format(Number(raw)), pt.x, Math.max(14, pt.y - 4));
        }
      }
      ctx.restore();
    },
  };
}

/** Подписи категорий под столбиками: длинный текст переносим по словам,
 *  чтобы соседние подписи не наезжали друг на друга (Chart.js рисует
 *  метку-массив как несколько строк). Ширина строки — слот категории
 *  минус просвет. */
function wrapCategoryLabels(
  canvas: HTMLCanvasElement,
  labels: string[],
): string[][] {
  const hostWidth = canvas.parentElement?.clientWidth ?? 0;
  const slot = hostWidth > 0 ? (hostWidth - 16) / Math.max(1, labels.length) : 240;
  const maxWidth = Math.max(90, slot - 28);
  const ctx = canvas.getContext("2d");
  const measure = (text: string): number => {
    if (!ctx) return text.length * 6.2;
    ctx.save();
    ctx.font = chartFont(400, Chart.defaults.font.size);
    const width = ctx.measureText(text).width;
    ctx.restore();
    return width;
  };
  return labels.map((text) => {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(" ")) {
      const probe = line ? `${line} ${word}` : word;
      if (line && measure(probe) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = probe;
      }
    }
    if (line) lines.push(line);
    return lines;
  });
}

function baseOptions(): ChartOptions<"bar"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: AXIS },
        ticks: { color: TICK, maxRotation: 0, autoSkip: false },
      },
      y: {
        grid: { color: GRID },
        border: { color: AXIS },
        ticks: { color: TICK },
      },
    },
  };
}

/* ------------------------------------------------------------------ */
/* График 1. Деньги на детей                                          */
/* ------------------------------------------------------------------ */

export function ArticleGraph1() {
  const locale = useLocale();
  const t = useArticleDict();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const nf = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
    [locale],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    applyChartDefaults();

    const options = baseOptions();
    options.scales!.y = {
      ...options.scales!.y,
      beginAtZero: true,
      max: 205,
      title: { display: true, text: t("g1Axis"), color: TICK },
      ticks: { color: TICK, stepSize: 50 },
    };

    const config: ChartConfiguration<"bar"> = {
      type: "bar",
      data: {
        labels: wrapCategoryLabels(canvas, [t("g1LabelPlaced"), t("g1LabelAid")]),
        datasets: [
          {
            label: t("g1Title"),
            data: [174.5, 2.59],
            backgroundColor: [COLORS.blue, COLORS.red],
            borderWidth: 0,
            borderRadius: 3,
            categoryPercentage: 0.6,
            barPercentage: 0.9,
          },
        ],
      },
      options,
      plugins: [makeValueLabels((n) => nf.format(n))],
    };

    chartRef.current = new Chart(canvas, config);
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [t, nf]);

  return (
    <ChartCard
      title={t("g1Title")}
      subtitle={t("g1Subtitle")}
      note={t("g1Note")}
      sources={t("g1Sources")}
    >
      <canvas ref={canvasRef} />
    </ChartCard>
  );
}

/* ------------------------------------------------------------------ */
/* График 2. На одного ребёнка в год                                  */
/* ------------------------------------------------------------------ */

export function ArticleGraph2() {
  const locale = useLocale();
  const t = useArticleDict();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    applyChartDefaults();

    const options = baseOptions();
    options.scales!.y = {
      ...options.scales!.y,
      beginAtZero: true,
      max: 50000,
      title: { display: true, text: t("g2Axis"), color: TICK },
      ticks: {
        color: TICK,
        stepSize: 10000,
        callback: (value) => nf.format(Number(value)),
      },
    };

    const config: ChartConfiguration<"bar"> = {
      type: "bar",
      data: {
        labels: wrapCategoryLabels(canvas, [
          t("g2LabelPlaced"),
          t("g2LabelAvg"),
          t("g2LabelMax"),
        ]),
        datasets: [
          {
            label: t("g2Title"),
            data: [46000, 1084, 655],
            backgroundColor: [COLORS.blue, COLORS.purple, COLORS.red],
            borderWidth: 0,
            borderRadius: 3,
            categoryPercentage: 0.6,
            barPercentage: 0.9,
          },
        ],
      },
      options,
      plugins: [makeValueLabels((n) => nf.format(n))],
    };

    chartRef.current = new Chart(canvas, config);
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [t, nf]);

  return (
    <ChartCard
      title={t("g2Title")}
      subtitle={t("g2Subtitle")}
      note={t("g2Note")}
      sources={t("g2Sources")}
      height={380}
    >
      <canvas ref={canvasRef} />
    </ChartCard>
  );
}

/* ------------------------------------------------------------------ */
/* График 3. Бюджет экстренной помощи (план/факт)                     */
/* ------------------------------------------------------------------ */

const G3_YEARS = ["2022", "2023", "2024", "2025"];
const G3_PLAN = [659.1, 754.4, 622.3, 585.2, 508.5];
const G3_FACT = [642.9, 749.0, 622.3, 570.2, null];

export function ArticleGraph3() {
  const locale = useLocale();
  const t = useArticleDict();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const nf = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    [locale],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    applyChartDefaults();

    const options = baseOptions();
    options.scales!.y = {
      ...options.scales!.y,
      beginAtZero: true,
      max: 880,
      title: { display: true, text: t("g3Axis"), color: TICK },
      ticks: { color: TICK, stepSize: 200 },
    };

    const config: ChartConfiguration<"bar"> = {
      type: "bar",
      data: {
        labels: [...G3_YEARS, t("g3YearPlan")],
        datasets: [
          {
            label: t("g3LabelPlan"),
            data: G3_PLAN,
            backgroundColor: COLORS.blue,
            borderWidth: 0,
            borderRadius: 2,
          },
          {
            label: t("g3LabelFact"),
            data: G3_FACT,
            backgroundColor: COLORS.red,
            borderWidth: 0,
            borderRadius: 2,
          },
        ],
      },
      options,
      plugins: [makeValueLabels((n) => nf.format(n))],
    };

    chartRef.current = new Chart(canvas, config);
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [t, nf]);

  return (
    <ChartCard
      title={t("g3Title")}
      subtitle={t("g3Subtitle")}
      legend={[
        { color: COLORS.blue, name: t("g3LabelPlan") },
        { color: COLORS.red, name: t("g3LabelFact") },
      ]}
      note={t("g3Note")}
      sources={t("g3Sources")}
      height={380}
    >
      <canvas ref={canvasRef} />
    </ChartCard>
  );
}

/* ------------------------------------------------------------------ */
/* График 4. Бедность против помощи                                   */
/* ------------------------------------------------------------------ */

const G4_POVERTY = 1738.1;
const G4_VALUES = [G4_POVERTY, 977.54, 54.58];
const G4_BAR_COLORS = [COLORS.blue, COLORS.purple, COLORS.red];

export function ArticleGraph4() {
  const locale = useLocale();
  const t = useArticleDict();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const nf = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    applyChartDefaults();

    const options = baseOptions();
    options.scales!.y = {
      ...options.scales!.y,
      beginAtZero: true,
      max: 2000,
      title: { display: true, text: t("g4Axis"), color: TICK },
      ticks: { color: TICK, stepSize: 500 },
    };
    options.scales!.yPct = {
      beginAtZero: true,
      min: 0,
      max: 100,
      position: "right",
      title: { display: true, text: t("g4AxisPct"), color: COLORS.blue },
      grid: { drawOnChartArea: false },
      border: { color: COLORS.blue },
      ticks: {
        color: COLORS.blue,
        stepSize: 25,
        callback: (value) => `${Math.round(Number(value))} %`,
      },
    };

    const config: ChartConfiguration<"bar"> = {
      type: "bar",
      data: {
        labels: wrapCategoryLabels(canvas, [
          t("g4LabelPoverty"),
          t("g4LabelRsa"),
          t("g4LabelMin"),
        ]),
        datasets: [
          {
            label: t("g4Title"),
            data: G4_VALUES,
            backgroundColor: G4_BAR_COLORS,
            borderWidth: 0,
            borderRadius: 3,
            categoryPercentage: 0.6,
            barPercentage: 0.9,
          },
        ],
      },
      options,
      plugins: [
        makeValueLabels((n) => `${nf.format(n)} €`),
        {
          id: "g4PovertyPct",
          afterDatasetsDraw(chart: Chart) {
            const { ctx, chartArea } = chart;
            const ys = chart.scales.yPct;
            ctx.save();
            ctx.textAlign = "right";
            ctx.textBaseline = "bottom";
            ctx.font = chartFont(600, 10);
            const vals = G4_VALUES;
            vals.forEach((v, i) => {
              const pct = (v / G4_POVERTY) * 100;
              const py = Math.max(chartArea.top + 10, ys.getPixelForValue(pct) - 2);
              ctx.fillStyle = G4_BAR_COLORS[i] ?? TICK;
              ctx.fillText(`${nf.format(pct)} %`, chartArea.right - 4, py);
            });
            ctx.restore();
          },
        },
      ],
    };

    chartRef.current = new Chart(canvas, config);
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [t, nf]);

  return (
    <ChartCard
      title={t("g4Title")}
      subtitle={t("g4Subtitle")}
      note={t("g4Note")}
      sources={t("g4Sources")}
      height={380}
    >
      <canvas ref={canvasRef} />
    </ChartCard>
  );
}
