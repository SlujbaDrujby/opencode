"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
  type ChartConfiguration,
  type ChartOptions,
} from "chart.js";
import { useLocale, useTranslations } from "next-intl";
import { applyChartDefaults, CHART_COLORS, chartFont } from "./chartTheme";

const POVERTY_PER_UC = 1337;

const RSA_TABLE: Record<number, number[]> = {
  1: [651.69, 977.54, 1173.05, 1433.73, 1694.41, 1955.09, 2215.77],
  2: [977.54, 1173.05, 1368.56, 1629.24, 1889.92, 2150.6, 2411.28],
};

const COLORS = {
  poverty: CHART_COLORS.blue,
  rsa: CHART_COLORS.purple,
  min: CHART_COLORS.red,
};

const GRID = "rgba(255,255,255,0.08)";
const TICK = "#94a3b8";

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Legend,
  Tooltip,
);

function readStat(n: number): number {
  return Math.min(2, Math.max(1, Math.round(n)));
}

function readKids(n: number): number {
  return Math.min(6, Math.max(0, Math.round(n)));
}

function ucFor(adults: number, kids: number): number {
  return 1 + 0.5 * (adults - 1) + 0.3 * kids;
}

function povertyThreshold(adults: number, kids: number): number {
  return POVERTY_PER_UC * ucFor(adults, kids);
}

function rsaFor(adults: number, kids: number): number {
  return RSA_TABLE[adults]?.[kids] ?? 0;
}

function allocRate(kids: number): number {
  if (kids <= 0) return 0;
  if (kids <= 5) return kids * 100;
  return 500 + 100 * (kids - 5);
}

function secoursRate(kids: number): number {
  if (kids <= 0) return 0;
  if (kids <= 2) return 85;
  if (kids <= 4) return 100;
  return 130;
}

function minMonthly(kids: number): number {
  if (kids <= 0) return 0;
  return (4 * allocRate(kids) + 3 * secoursRate(kids)) / 12;
}

function wrapLabel(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(test).width > maxWidth) {
      if (line.split(" ").length === 1) {
        lines.push(line);
        line = w;
      } else {
        lines.push(line);
        line = w;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function makeValueLabelPlugin(
  format: (n: number) => string,
  pctValue: (v: number) => number,
) {
  return {
    id: "familyValueLabels",
    afterDatasetsDraw(chart: Chart) {
      const { ctx, chartArea } = chart;
      ctx.save();
      ctx.textAlign = "center";
      for (const d of chart.data.datasets) {
        if (d.hidden) continue;
        const meta = chart.getDatasetMeta(chart.data.datasets.indexOf(d));
        for (let i = 0; i < meta.data.length; i++) {
          const pt = meta.data[i] as { x: number; y: number; width?: number };
          const label = d.data?.[i] as number | undefined;
          if (label === undefined || Number.isNaN(Number(label))) continue;
          const color = (d.backgroundColor as string) || "#fff";
          const val = Number(label);
          const y = Math.max(16, pt.y - 7);
          const valText = format(val);
          // Значение над столбиком — цветом самого столбика.
          ctx.font = chartFont(700);
          ctx.fillStyle = color;
          ctx.fillText(valText, pt.x, y);

          ctx.font = chartFont(400);
          ctx.fillStyle = TICK;
          const lines = wrapLabel(ctx, d.label ?? "", (pt.width ?? 40) + 30);
          let ty = chartArea.bottom + 14;
          for (const ln of lines) {
            ctx.fillText(ln, pt.x, ty);
            ty += 13;
          }

          ctx.save();
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 3]);
          const pct = pctValue(val);
          ctx.font = chartFont(600, 10);
          const pctText = `${pct.toFixed(1).replace(".", ",")} %`;
          const pctWidth = ctx.measureText(pctText).width;
          const valHalf = ctx.measureText(valText).width / 2;
          const barRight = pt.x + (pt.width ?? 20) / 2;
          const xFrom = Math.max(barRight, pt.x + valHalf + 6);
          const xTo = chartArea.right - 6 - pctWidth - 10;
          if (xFrom < xTo - 4) {
            ctx.beginPath();
            ctx.moveTo(xFrom, pt.y);
            ctx.lineTo(xTo, pt.y);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          ctx.textAlign = "right";
          ctx.fillText(pctText, chartArea.right - 6, pt.y + 3);
          ctx.restore();
        }
      }
      ctx.restore();
    },
  };
}

function makeChart(
  canvas: HTMLCanvasElement,
  t: ReturnType<typeof useTranslations<"family">>,
  adults: number,
  kids: number,
  visible: { poverty: boolean; rsa: boolean; min: boolean },
  showPct: boolean,
  plugin: { id: string; afterDatasetsDraw?: (chart: Chart) => void },
): Chart<"bar"> {
  const poverty = povertyThreshold(adults, kids);
  const rsa = rsaFor(adults, kids);
  const min = minMonthly(kids);

  const pctValue = (v: number): number =>
    poverty === 0 ? 0 : (v / poverty) * 100;

  const maxChart = Math.max(100, Math.max(poverty, rsa, min));
  const sMax = Math.ceil(maxChart / 500) * 500;
  const pctMax = poverty === 0 ? 100 : (sMax / poverty) * 100;

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (item) => {
            const val = Number(item.raw ?? 0);
            return `${item.dataset.label}: ${val.toLocaleString("fr-FR", {
              maximumFractionDigits: 2,
            })} € (${pctValue(val).toFixed(1)} %)`;
          },
        },
      },
    },
    layout: {
      padding: { bottom: 58 },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { display: false },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        min: 0,
        max: sMax,
        position: "left",
        title: { display: true, text: t("euroAxis"), color: TICK },
        grid: { color: GRID },
        ticks: { color: TICK },
      },
      ...(showPct
        ? {
            yPct: {
              beginAtZero: true,
              min: 0,
              max: pctMax,
              position: "right" as const,
              title: { display: true, text: t("pctAxis"), color: TICK },
              grid: {
                color: "rgba(148,163,184,0.15)",
              },
              border: { display: true, color: TICK },
              ticks: {
                color: TICK,
                stepSize: 10,
                callback: (value: string | number) => `${Math.round(Number(value))} %`,
              },
            },
          }
        : {}),
    },
  };

  const config: ChartConfiguration<"bar"> = {
    type: "bar",
    data: {
      labels: [""],
      datasets: [
        {
          label: t("povertyLegend"),
          data: [poverty],
          yAxisID: "y",
          categoryPercentage: 0.925,
          barPercentage: 0.7568,
          backgroundColor: COLORS.poverty,
          borderColor: COLORS.poverty,
          borderWidth: 0,
          hidden: !visible.poverty,
        },
        {
          label: t("rsaLegend"),
          data: [rsa],
          yAxisID: "y",
          categoryPercentage: 0.925,
          barPercentage: 0.7568,
          backgroundColor: COLORS.rsa,
          borderColor: COLORS.rsa,
          borderWidth: 0,
          hidden: !visible.rsa,
        },
        {
          label: t("minLegend"),
          data: [min],
          yAxisID: "y",
          categoryPercentage: 0.925,
          barPercentage: 0.7568,
          backgroundColor: COLORS.min,
          borderColor: COLORS.min,
          borderWidth: 0,
          hidden: !visible.min,
        },
      ],
    },
    options,
    plugins: [plugin],
  };

  return new Chart(canvas, config);
}

export function FamilyChart() {
  const t = useTranslations("family");
  const locale = useLocale();

  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(1);
  const [visible, setVisible] = useState({ poverty: true, rsa: true, min: true });
  const [showPct, setShowPct] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const nfMoney = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    [locale],
  );

  const nfCompact = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    applyChartDefaults();

    const format = (n: number): string =>
      n >= 1000 ? `${nfCompact.format(n)} €` : `${nfMoney.format(n)} €`;

    const poverty = povertyThreshold(adults, kids);
    const pctValue = (v: number): number =>
      poverty === 0 ? 0 : (v / poverty) * 100;

    const plugin = makeValueLabelPlugin(format, pctValue);
    chartRef.current?.destroy();
    chartRef.current = makeChart(canvas, t, adults, kids, visible, showPct, plugin);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [t, locale, nfMoney, nfCompact, adults, kids, visible, showPct]);

  const poverty = povertyThreshold(adults, kids);
  const rsa = rsaFor(adults, kids);
  const min = minMonthly(kids);

  const toggleBar = (key: keyof typeof visible) => {
    setVisible((v) => ({ ...v, [key]: !v[key] }));
  };

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-lg shadow-black/30">
      <div className="px-5 pt-5 sm:px-6">
        <h2 className="text-lg font-bold tracking-tight text-white">{t("title")}</h2>
        <p className="mt-1 text-sm text-zinc-400">{t("subtitle")}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4 px-5 sm:px-6">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs uppercase tracking-wide text-zinc-500">
            {t("adultsLabel")}
          </span>
          <select
            value={adults}
            onChange={(e) => setAdults(readStat(Number(e.target.value)))}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 outline-none focus:border-sky-500"
          >
            {[1, 2].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-xs uppercase tracking-wide text-zinc-500">
            {t("childrenLabel")}
          </span>
          <select
            value={kids}
            onChange={(e) => setKids(readKids(Number(e.target.value)))}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 outline-none focus:border-sky-500"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-300">
          {(
            [
              ["poverty", t("povertyLegend")],
              ["rsa", t("rsaLegend")],
              ["min", t("minLegend")],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={visible[key]}
                onChange={() => toggleBar(key)}
                className="h-4 w-4 accent-sky-500"
              />
              {label}
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showPct}
              onChange={() => setShowPct((v) => !v)}
              className="h-4 w-4 accent-sky-500"
            />
            {t("togglePct")}
          </label>
        </div>
      </div>

      <div className="relative mt-4 h-[320px] px-2 sm:h-[360px]">
        <canvas ref={canvasRef} />
      </div>

      <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-500 sm:px-6">
        {t("summary", {
          poverty: nfMoney.format(poverty),
          rsa: nfMoney.format(rsa),
          min: nfMoney.format(min),
          diff: nfMoney.format(poverty - min),
        })}
      </p>

      <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-500 sm:px-6">
        {t("sources")}
      </p>
    </div>
  );
}