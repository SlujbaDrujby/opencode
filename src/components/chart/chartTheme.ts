import { Chart } from "chart.js";

/**
 * Единый вид графиков статьи.
 *
 * Один шрифт (тот же, что у основного текста страницы), один размер подписей
 * и одна палитра столбиков: чем выше значение, тем холоднее цвет —
 * синий → фиолетовый → красный.
 */

export const CHART_GRID = "rgba(255,255,255,0.08)";
export const CHART_AXIS = "rgba(255,255,255,0.15)";
export const CHART_TICK = "#94a3b8";

/** Палитра столбиков: синий — высокие, фиолетовый — средние, красный — низкие. */
export const CHART_COLORS = {
  blue: "#5aa8e4",
  purple: "#b06cd3",
  red: "#df5c4e",
  grey: "#969ca2",
};

/** Размер подписей во всех графиках, px. */
export const CHART_FONT_SIZE = 11;

/** Подписи внутри графиков — тем же шрифтом, что основной текст страницы. */
export function applyChartDefaults(): void {
  if (typeof document !== "undefined") {
    const family = getComputedStyle(document.body).fontFamily;
    if (family) {
      Chart.defaults.font.family = family;
    }
  }
  Chart.defaults.font.size = CHART_FONT_SIZE;
}

/** Строка шрифта для подписей, которые рисуются вручную. */
export function chartFont(weight: number, size: number = CHART_FONT_SIZE): string {
  return `${weight} ${size}px ${Chart.defaults.font.family}`;
}
