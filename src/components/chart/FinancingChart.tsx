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
import { useLocale, useTranslations } from "next-intl";

const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];

const COST_M = [79.34, 81.3, 83.25, 92.12, 107.77, 119.18, 124.55];
const AID_M = [2.382, 2.286, 2.246, 2.942, 3.35, 2.818, 2.582];

const PLACED = [2100, 2205, 2311, 2682, 3053, 3424, 3795];
const FAMILY_OPEN = [1912, 1999, 2092, 2192, 2293, 2393, 2493];

const PLACED_KIND = ["interp", "interp", "exact", "interp", "interp", "exact", "extrap"];
const FAMILY_KIND = ["exact", "exact", "exact", "interp", "interp", "exact", "extrap"];

const COLORS = {
  cost: "#fb7185",
  aid: "#34d399",
  placed: "#a5b4fc",
  family: "#c4b5fd",
};

const GRID = "rgba(255,255,255,0.08)";
const TICK = "#94a3b8";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Legend,
);

function makeValueLabelPlugin(format: (n: number) => string) {
  return {
    id: "valueLabels",
    afterDatasetsDraw(chart: Chart) {
      const { ctx } = chart;
      ctx.save();
      ctx.font = "600 10px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      for (const d of chart.data.datasets) {
        if (d.hidden) continue;
        const meta = chart.getDatasetMeta(chart.data.datasets.indexOf(d));
        // Подпись значения — цветом своей линии.
        const color =
          (d.borderColor as string) || (d.backgroundColor as string) || TICK;
        for (let i = 0; i < meta.data.length; i++) {
          const pt = meta.data[i] as { x: number; y: number };
          const label = d.data?.[i] as number | undefined;
          if (label === undefined) continue;
          ctx.fillStyle = color;
          ctx.fillText(format(label), pt.x, pt.y - 7);
        }
      }
      ctx.restore();
    },
  };
}

function makeChart(
  canvas: HTMLCanvasElement,
  t: ReturnType<typeof useTranslations<"graph">>,
  plugin: { id: string; afterDatasetsDraw?: (chart: Chart) => void },
): Chart<"line"> {
  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: TICK,
          usePointStyle: true,
          boxWidth: 8,
          font: { size: 12 },
        },
      },
      tooltip: { enabled: false },
    },
    scales: {
      x: {
        title: { display: true, text: t("axisYear"), color: TICK },
        grid: { color: GRID },
        ticks: { color: TICK },
      },
      y: {
        type: "linear",
        position: "left",
        title: { display: true, text: t("axisCost"), color: TICK },
        grid: { color: GRID },
        ticks: { color: TICK },
      },
      y1: {
        type: "linear",
        position: "right",
        title: { display: true, text: t("axisChildren"), color: TICK },
        grid: { drawOnChartArea: false },
        ticks: { color: TICK },
      },
    },
  };

  const config: ChartConfiguration<"line"> = {
    type: "line",
    data: {
      labels: YEARS,
      datasets: [
        {
          label: t("costLegend"),
          data: COST_M,
          yAxisID: "y",
          borderColor: COLORS.cost,
          backgroundColor: COLORS.cost,
          borderWidth: 2.5,
          pointRadius: 4,
          pointHoverRadius: 4,
        },
        {
          label: t("aidLegend"),
          data: AID_M,
          yAxisID: "y",
          borderColor: COLORS.aid,
          backgroundColor: COLORS.aid,
          borderWidth: 2.5,
          pointRadius: 4,
          pointHoverRadius: 4,
        },
        {
          label: t("placedLegend"),
          data: PLACED,
          yAxisID: "y1",
          borderColor: COLORS.placed,
          backgroundColor: COLORS.placed,
          borderWidth: 2.5,
          borderDash: [6, 4],
          pointRadius: 4,
          pointHoverRadius: 4,
        },
        {
          label: t("familyLegend"),
          data: FAMILY_OPEN,
          yAxisID: "y1",
          borderColor: COLORS.family,
          backgroundColor: COLORS.family,
          borderWidth: 2.5,
          borderDash: [2, 4],
          pointRadius: 4,
          pointHoverRadius: 4,
        },
      ],
    },
    options,
    plugins: [plugin],
  };

  return new Chart(canvas, config);
}

export function FinancingChart() {
  const t = useTranslations("graph");
  const locale = useLocale();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const nfMoney = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale],
  );
  const nfMoney1 = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );
  const nfInt = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const nfCompact = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const badge = (kind: string): string =>
    kind === "exact"
      ? t("badgeExact")
      : kind === "interp"
        ? t("badgeInterp")
        : t("badgeExtrap");

  const badgeClass = (kind: string): string =>
    kind === "exact"
      ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
      : kind === "interp"
        ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
        : "border-sky-400/40 bg-sky-400/10 text-sky-300";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const format = (n: number): string =>
      n >= 1000 ? nfCompact.format(n) : nfMoney.format(n);

    const plugin = makeValueLabelPlugin(format);
    chartRef.current = makeChart(canvas, t, plugin);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [t, locale, nfCompact, nfMoney]);

  const totalCost = COST_M[COST_M.length - 1];
  const totalAid = AID_M[AID_M.length - 1];
  const totalPlaced = PLACED[PLACED.length - 1];
  const totalFamily = FAMILY_OPEN[FAMILY_OPEN.length - 1];

  const cards = [
    { title: t("costLegend"), value: nfMoney1.format(totalCost), color: COLORS.cost },
    { title: t("aidLegend"), value: nfMoney1.format(totalAid), color: COLORS.aid },
    { title: t("placedLegend"), value: nfInt.format(totalPlaced), color: COLORS.placed },
    { title: t("familyLegend"), value: nfInt.format(totalFamily), color: COLORS.family },
  ];

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-lg shadow-black/30">
      <div className="px-5 pt-5 sm:px-6">
        <h2 className="text-lg font-bold tracking-tight text-white">{t("title")}</h2>
        <p className="mt-1 text-sm text-zinc-400">{t("subtitle")}</p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 px-5 sm:grid-cols-4 sm:px-6">
        {cards.map((c) => (
          <div
            key={c.title}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2.5"
          >
            <p className="text-base font-semibold tabular-nums" style={{ color: c.color }}>
              {c.value}
            </p>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-zinc-400">
              {c.title}
            </p>
          </div>
        ))}
      </div>

      <div className="relative mt-4 h-[380px] px-2 sm:h-[420px]">
        <canvas ref={canvasRef} />
      </div>

      <div className="overflow-x-auto border-t border-zinc-800 px-0 py-4">
        <div className="mx-auto max-w-full px-5 sm:px-6">
          <table className="w-full min-w-max text-sm">
            <thead>
              <tr className="text-start text-xs uppercase tracking-wide text-zinc-500">
                <th className="px-2 py-1 text-start font-medium">{t("tableYear")}</th>
                <th className="px-2 py-1 text-end font-medium">{t("tableCost")}</th>
                <th className="px-2 py-1 text-end font-medium">{t("tableAid")}</th>
                <th className="px-2 py-1 text-end font-medium">{t("tablePlaced")}</th>
                <th className="px-2 py-1 text-end font-medium">{t("tableFamily")}</th>
              </tr>
            </thead>
            <tbody>
              {YEARS.map((y, i) => (
                <tr
                  key={y}
                  className="border-t border-zinc-800/70 text-zinc-300"
                >
                  <td className="px-2 py-1.5 font-medium text-zinc-200">{y}</td>
                  <td className="px-2 py-1.5 text-end tabular-nums">{nfMoney.format(COST_M[i])}</td>
                  <td className="px-2 py-1.5 text-end tabular-nums">{nfMoney.format(AID_M[i])}</td>
                  <td className="px-2 py-1.5 text-end tabular-nums">
                    {nfInt.format(PLACED[i])}
                    <span
                      className={`ms-2 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeClass(PLACED_KIND[i])}`}
                    >
                      {badge(PLACED_KIND[i])}
                    </span>
                  </td>
                  <td className="px-2 py-1.5 text-end tabular-nums">
                    {nfInt.format(FAMILY_OPEN[i])}
                    <span
                      className={`ms-2 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeClass(FAMILY_KIND[i])}`}
                    >
                      {badge(FAMILY_KIND[i])}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="border-t border-zinc-800 px-5 py-4 text-xs leading-relaxed text-zinc-500 sm:px-6">
        {t("sources")}
      </p>
    </div>
  );
}