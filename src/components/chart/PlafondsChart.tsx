"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Legend,
  type ChartConfiguration,
  type ChartOptions,
} from "chart.js";
import { useLocale, useMessages } from "next-intl";
import { applyChartDefaults, chartFont } from "./chartTheme";

/**
 * Aide départementale (Maine-et-Loire) ramenée au mois, comparée aux normes
 * « Alimentation » des budgets-types UNAF (valeur de décembre) et au budget de
 * référence ONPES/IRES (1er semestre 2022).
 *
 * Le montant ne change qu'à la date de la décision : entre deux changements la
 * ligne reste horizontale, puis monte verticalement sous la nouvelle date
 * (escalier explicite, construit point par point — pas d'indexation continue).
 * Les années sans données publiées (UNAF 2016-2018 et 2024) sont reliées par un
 * pointillé, qui n'est pas une mesure.
 */

const X_MIN = 2012.4;
const X_MAX = 2026.6;
const DEC = 11 / 12;

type P = { x: number; y: number };

const COLORS = {
  dept: "#f87171",
  unafC: "#60a5fa",
  unafH: "#4ade80",
  onpes: "#c084fc",
  onpes2: "#fbbf24",
  gap: "#64748b",
};

const GRID = "rgba(255,255,255,0.08)";
const TICK = "#94a3b8";

// Département de Maine-et-Loire, 1 enfant, ramené au mois :
//   610 €/an = 50,83 €/mois (RDEF, avril 2018) ;
//   655 €/an = 54,58 €/mois (délibération 2025_06_CD_0078, en vigueur au 01.07.2025).
const DEPT: P[] = [
  { x: 2018.25, y: 50.83 },
  { x: 2025.5, y: 54.58 },
  { x: X_MAX, y: 54.58 },
];

// Budgets-types UNAF, poste « Alimentation », décembre ; null = pas de donnée.
const UNAF_C: (P | null)[] = [
  { x: 2012 + DEC, y: 549.69 },
  { x: 2013 + DEC, y: 551.79 },
  { x: 2014 + DEC, y: 549.83 },
  { x: 2015 + DEC, y: 562.18 },
  null,
  null,
  null,
  { x: 2019 + DEC, y: 613.75 },
  { x: 2020 + DEC, y: 628.52 },
  { x: 2021 + DEC, y: 640.97 },
  { x: 2022 + DEC, y: 721.17 },
  { x: 2023 + DEC, y: 774.71 },
  null,
  { x: 2025 + DEC, y: 799.44 },
];

const UNAF_H: (P | null)[] = [
  { x: 2012 + DEC, y: 437.32 },
  { x: 2013 + DEC, y: 439.46 },
  { x: 2014 + DEC, y: 438.13 },
  { x: 2015 + DEC, y: 448.91 },
  null,
  null,
  null,
  { x: 2019 + DEC, y: 492.19 },
  { x: 2020 + DEC, y: 505.16 },
  { x: 2021 + DEC, y: 515.91 },
  { x: 2022 + DEC, y: 580.01 },
  { x: 2023 + DEC, y: 622.73 },
  null,
  { x: 2025 + DEC, y: 640.12 },
];

// ONPES/IRES, budget de référence, poste alimentation, 1er semestre 2022.
const ONPES_SEUL: P[] = [
  { x: X_MIN, y: 255 },
  { x: X_MAX, y: 255 },
];
const ONPES_MONO: P[] = [
  { x: X_MIN, y: 442 },
  { x: X_MAX, y: 442 },
];

/** Escalier : palier horizontal jusqu'à la date suivante, puis montée sous elle. */
function stepify(points: P[]): P[] {
  if (points.length === 0) return [];
  const out: P[] = [points[0]];
  for (let i = 1; i < points.length; i += 1) {
    out.push({ x: points[i].x, y: points[i - 1].y });
    out.push({ x: points[i].x, y: points[i].y });
  }
  return out;
}

/** Sépare les suites continues et renvoie aussi les ponts entre elles. */
function splitRuns(raw: (P | null)[]): { runs: P[][]; bridges: P[][] } {
  const runs: P[][] = [];
  let cur: P[] = [];
  for (const p of raw) {
    if (p === null) {
      if (cur.length) runs.push(cur);
      cur = [];
      continue;
    }
    cur.push(p);
  }
  if (cur.length) runs.push(cur);

  const bridges: P[][] = [];
  for (let i = 0; i + 1 < runs.length; i += 1) {
    const a = runs[i][runs[i].length - 1];
    const b = runs[i + 1][0];
    if (b.x - a.x > 0.5) bridges.push([a, b]);
  }
  return { runs, bridges };
}

const RU_FALLBACK: Record<string, string> = {
  title: "Потолок помощи департамента против норматива на питание",
  subtitle:
    "Красная линия — сколько департамент Мен-и-Луары в год может выделить на одного ребёнка (в пересчёте на месяц). Остальные линии — сколько, по расчётам UNAF и ONPES/IRES, стоит еда для семьи. Цифра меняется только в дату решения; между изменениями она держится на одном уровне.",
  legendDept: "Потолок департамента (один ребёнок)",
  legendDeptDesc:
    "верхняя граница помощи на ребёнка: 610 € в год (50,83 €/мес) до 30.06.2025, 655 € в год (54,58 €/мес) с 01.07.2025.",
  legendUnafC: "Норма питания UNAF, тип C",
  legendUnafCDesc:
    "стоимость еды в месяц для одного взрослого и двух детей 6 и 12 лет (бюджет-тип UNAF, значение за декабрь).",
  legendUnafH: "Норма питания UNAF, тип H",
  legendUnafHDesc:
    "то же для одного взрослого и подростка (значение за декабрь).",
  legendOnpesSeul: "Ориентир ONPES/IRES 2022, одинокий взрослый",
  legendOnpesSeulDesc:
    "справочный минимум на еду для одного человека по оценке ONPES/IRES, значение 2022 года.",
  legendOnpesMono: "Ориентир ONPES/IRES 2022, неполная семья с 2 детьми",
  legendOnpesMonoDesc: "то же для одного взрослого с двумя детьми, 2022 год.",
  legendMissingName: "Пунктир — годы без данных",
  legendMissingDesc:
    "за 2016–2018 и 2024 UNAF значений не публиковала; пунктир лишь соединяет известные точки, это не измерение.",
  euroAxis: "€ в месяц",
  yearAxis: "Год",
  summary:
    "Потолок помощи департамента на одного ребёнка — {dept} € в месяц (655 € в год, с 01.07.2025), тогда как норма питания UNAF для неполной семьи с двумя детьми — {unafC} € в месяц, а для одного взрослого с подростком — {unafH} € в месяц.",
  sources:
    "Источники: RDEF Enfance-Famille 2025 (стр. 32-33) и делиберация 2025_06_CD_0078 от 25.06.2025 — 85 € за secours (было 70 €), потолок 655 € в год = 54,58 € в месяц, в силе с 01.07.2025; RDEF апрель 2018 (RAA департамента) — 610 € в год = 50,83 € в месяц; бюджеты-типы UNAF, статья «Alimentation», декабрь (архивы UNAF 2012-2015 и 2019-2023, страницы unaf.fr для декабря 2025); ONPES/IRES, Eclairages n° 24, 1-е полугодие 2022. 2016-2018 и 2024: данные UNAF не опубликованы, без интерполяции.",
};

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Legend,
);

export function PlafondsChart() {
  const locale = useLocale();
  const messages = useMessages() as { plafonds?: Record<string, string> };
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const dict = useMemo(
    () => ({ ...RU_FALLBACK, ...(messages.plafonds ?? {}) }),
    [messages],
  );
  const t = (key: string): string => dict[key] ?? RU_FALLBACK[key] ?? key;

  const nf = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale],
  );

  const summary = useMemo(
    () =>
      t("summary")
        .replace("{dept}", nf.format(54.58))
        .replace("{unafC}", nf.format(799.44))
        .replace("{unafH}", nf.format(640.12)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dict, nf],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    applyChartDefaults();

    const unafC = splitRuns(UNAF_C);
    const unafH = splitRuns(UNAF_H);

    const datasets: ChartConfiguration<"line">["data"]["datasets"] = [
      {
        label: t("legendDept"),
        data: stepify(DEPT),
        borderColor: COLORS.dept,
        borderWidth: 3,
        pointRadius: 0,
        order: 1,
      },
      {
        label: t("legendDept"),
        data: DEPT,
        showLine: false,
        pointRadius: 2.5,
        pointBackgroundColor: COLORS.dept,
        order: 1,
      },
    ];

    const pushSeries = (color: string, label: string, part: { runs: P[][]; bridges: P[][] }) => {
      for (const run of part.runs) {
        datasets.push({
          label,
          data: stepify(run),
          borderColor: color,
          borderWidth: 2,
          pointRadius: 0,
          order: 2,
        });
        datasets.push({
          label,
          data: run,
          showLine: false,
          pointRadius: 2.5,
          pointBackgroundColor: color,
          order: 2,
        });
      }
      for (const bridge of part.bridges) {
        datasets.push({
          label: t("legendMissingName"),
          data: stepify(bridge),
          borderColor: COLORS.gap,
          borderWidth: 1.5,
          borderDash: [2, 4],
          pointRadius: 0,
          order: 3,
        });
      }
    };

    pushSeries(COLORS.unafC, t("legendUnafC"), unafC);
    pushSeries(COLORS.unafH, t("legendUnafH"), unafH);

    datasets.push(
      {
        label: t("legendOnpesSeul"),
        data: ONPES_SEUL,
        borderColor: COLORS.onpes,
        borderWidth: 1.5,
        borderDash: [7, 5],
        pointRadius: 0,
        order: 4,
      },
      {
        label: t("legendOnpesMono"),
        data: ONPES_MONO,
        borderColor: COLORS.onpes2,
        borderWidth: 1.5,
        borderDash: [7, 5],
        pointRadius: 0,
        order: 4,
      },
    );

    const options: ChartOptions<"line"> = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
      },
      scales: {
        x: {
          type: "linear",
          min: X_MIN,
          max: X_MAX,
          grid: { color: GRID },
          border: { color: "rgba(255,255,255,0.15)" },
          title: { display: true, text: t("yearAxis"), color: TICK },
          ticks: {
            color: TICK,
            stepSize: 2,
            maxRotation: 0,
            callback: (value) =>
              Number.isInteger(value) ? String(value) : "",
          },
        },
        y: {
          beginAtZero: true,
          suggestedMax: 900,
          title: { display: true, text: t("euroAxis"), color: TICK },
          grid: { color: GRID },
          border: { color: "rgba(255,255,255,0.15)" },
          ticks: { color: TICK, callback: (value) => `${value} €` },
        },
      },
    };

    const config: ChartConfiguration<"line"> = {
      type: "line",
      data: { datasets },
      options,
      plugins: [
        {
          id: "plafondsValueLabels",
          afterDatasetsDraw(chart: Chart) {
            const { ctx, chartArea } = chart;
            const xs = chart.scales.x;
            const ys = chart.scales.y;
            ctx.save();
            ctx.textAlign = "center";
            ctx.textBaseline = "bottom";
            ctx.font = chartFont(700);
            ctx.fillStyle = COLORS.dept;
            const marks: { x: number; y: number }[] = [
              { x: (2018.25 + 2025.5) / 2, y: 50.83 },
              { x: (2025.5 + X_MAX) / 2, y: 54.58 },
            ];
            for (const m of marks) {
              const px = Math.min(
                Math.max(xs.getPixelForValue(m.x), chartArea.left + 22),
                chartArea.right - 22,
              );
              const py = Math.max(chartArea.top + 10, ys.getPixelForValue(m.y) - 6);
              ctx.fillText(`${nf.format(m.y)} €`, px, py);
            }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dict, nf]);

  const legend: { color: string; style: "solid" | "dashed" | "dotted"; name: string; desc: string }[] = [
    { color: COLORS.dept, style: "solid", name: t("legendDept"), desc: t("legendDeptDesc") },
    { color: COLORS.unafC, style: "solid", name: t("legendUnafC"), desc: t("legendUnafCDesc") },
    { color: COLORS.unafH, style: "solid", name: t("legendUnafH"), desc: t("legendUnafHDesc") },
    { color: COLORS.onpes, style: "dashed", name: t("legendOnpesSeul"), desc: t("legendOnpesSeulDesc") },
    { color: COLORS.onpes2, style: "dashed", name: t("legendOnpesMono"), desc: t("legendOnpesMonoDesc") },
    { color: COLORS.gap, style: "dotted", name: t("legendMissingName"), desc: t("legendMissingDesc") },
  ];

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-lg shadow-black/30">
      <div className="px-5 pt-5 sm:px-6">
        <h2 className="text-lg font-bold tracking-tight text-white">
          {t("title")}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">
          {t("subtitle")}
        </p>

        <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {legend.map((item) => (
            <li key={item.name + item.desc} className="flex gap-2.5">
              <span
                aria-hidden="true"
                className="mt-1.5 inline-block h-0 w-6 shrink-0 border-t-2"
                style={{ borderColor: item.color, borderTopStyle: item.style }}
              />
              <p className="text-xs leading-relaxed text-zinc-400">
                <span className="font-semibold text-zinc-200">{item.name}</span>
                {" — "}
                {item.desc}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-4 h-[380px] px-2 sm:h-[440px]">
        <canvas ref={canvasRef} />
      </div>

      <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-400 sm:px-6">
        {summary}
      </p>

      <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-500 sm:px-6">
        {t("sources")}
      </p>
    </div>
  );
}
