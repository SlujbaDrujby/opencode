import type { StaticImageData } from "next/image";

import diagonalNoise from "../png/diagonal-noise.png";
import gridNoise from "../png/grid-noise.png";
import lightMesh from "../png/light-mesh.png";
import subtleDots from "../png/subtle-dots.png";
import subtleFreckles from "../png/subtle-freckles.png";
import subtleGrey from "../png/subtle-grey.png";

export const WINDOWS_SYSTEM_FONTS: readonly string[] = [
  "Segoe UI",
  "Arial",
  "Calibri",
  "Cambria",
  "Cambria Math",
  "Candara",
  "Comic Sans MS",
  "Consolas",
  "Constantia",
  "Corbel",
  "Courier New",
  "Ebrima",
  "Franklin Gothic Medium",
  "Gabriola",
  "Gadugi",
  "Georgia",
  "Impact",
  "Ink Free",
  "Javanese Text",
  "Leelawadee UI",
  "Lucida Console",
  "Lucida Sans Unicode",
  "Malgun Gothic",
  "Marlett",
  "Microsoft Himalaya",
  "Microsoft JhengHei",
  "Microsoft New Tai Lue",
  "Microsoft PhagsPa",
  "Microsoft Sans Serif",
  "Microsoft Tai Le",
  "Microsoft YaHei",
  "Microsoft Yi Baiti",
  "MingLiU",
  "MS Gothic",
  "MS PGothic",
  "MV Boli",
  "Nirmala UI",
  "NSimSun",
  "Palatino Linotype",
  "Segoe MDL2 Assets",
  "Segoe Print",
  "Segoe Script",
  "Segoe UI Emoji",
  "Segoe UI Historic",
  "Segoe UI Symbol",
  "SimSun",
  "Sitka",
  "Tahoma",
  "Times New Roman",
  "Trebuchet MS",
  "Verdana",
  "Webdings",
  "Wingdings",
  "Yu Gothic",
];

export const FONTS = {
  body: 'var(--font-noto-sans, "Segoe UI"), system-ui, sans-serif',
  mono: 'ui-monospace, "Cascadia Code", Consolas, "Courier New", monospace',
  arabic: 'var(--font-noto-arabic), var(--font-noto-sans), sans-serif',
  ethiopic: 'var(--font-noto-ethiopic), var(--font-noto-sans), sans-serif',
  georgian: 'var(--font-noto-georgian), var(--font-noto-sans), sans-serif',
  armenian: 'var(--font-noto-armenian), var(--font-noto-sans), sans-serif',
} as const;

export const FONT_VARS: Record<string, string> = {
  "--ef-font-body": FONTS.body,
  "--ef-font-mono": FONTS.mono,
  "--ef-font-arabic": FONTS.arabic,
  "--ef-font-ethiopic": FONTS.ethiopic,
  "--ef-font-georgian": FONTS.georgian,
  "--ef-font-armenian": FONTS.armenian,
};

export type DocBoxColor = { hex: string; alpha: number };

export const DOC_CONTENT_COLORS = {
  frameLight: { hex: "#fdba74", alpha: 1 },
  frameDark: { hex: "#c2410c", alpha: 1 },
  bgLight: { hex: "#fafafa", alpha: 0.6 },
  bgDark: { hex: "#27272a", alpha: 0.25 },
} as const;

const rgbArray = (hex: string): [number, number, number] => {
  const h = hex.replace(/^#/, "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toRgba = (c: DocBoxColor): string => {
  const [r, g, b] = rgbArray(c.hex);
  return `rgba(${r}, ${g}, ${b}, ${c.alpha})`;
};

export const DOC_BOX_VARS: Record<string, string> = {
  "--ef-box-frame-l": toRgba(DOC_CONTENT_COLORS.frameLight),
  "--ef-box-frame-d": toRgba(DOC_CONTENT_COLORS.frameDark),
  "--ef-box-bg-l": toRgba(DOC_CONTENT_COLORS.bgLight),
  "--ef-box-bg-d": toRgba(DOC_CONTENT_COLORS.bgDark),
};

export const BOX_VARS_INLINE = `(function(){try{
  var raw=window.localStorage.getItem("ef-doc-box-colors");
  if(!raw)return;
  var saved=JSON.parse(raw);
  var vars=["frameLight:--ef-box-frame-l","frameDark:--ef-box-frame-d","bgLight:--ef-box-bg-l","bgDark:--ef-box-bg-d"];
  var st=document.documentElement.style;
  for(var i=0;i<vars.length;i++){
    var parts=vars[i].split(":");
    var c=saved[parts[0]];
    if(!c||typeof c.hex!=="string"||typeof c.alpha!=="number")continue;
    var h=c.hex.replace(/^#/,"");
    var full=h.length===3?h.split("").map(function(ch){return ch+ch}).join(""):h;
    var n=parseInt(full,16);
    st.setProperty(parts[1],"rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+c.alpha+")");
  }
}catch(e){}})();`;

export const BOX_VARS_STORAGE_KEY = "ef-doc-box-colors";

export const DOC_CONTENT_BOX = {
  bg: "bg-[color:var(--ef-box-bg-l)] dark:bg-[color:var(--ef-box-bg-d)]",
  frame:
    "border-[color:var(--ef-box-frame-l)] dark:border-[color:var(--ef-box-frame-d)]",
} as const;

export type HeadingLevelStyle = {
  bar: string;
  lead: string;
  dot: string;
  indent: string;
  font: string;
  texture: StaticImageData;
};

export const HEADING_LEVELS: Record<number, HeadingLevelStyle> = {
  1: {
    bar: "border-s-zinc-700 dark:border-s-zinc-300",
    lead: "text-zinc-800 dark:text-zinc-200",
    dot: "bg-zinc-700 dark:bg-zinc-300",
    indent: "ms-0",
    font: "text-3xl font-bold",
    texture: subtleGrey,
  },
  2: {
    bar: "border-s-sky-500 dark:border-s-sky-400",
    lead: "text-sky-700 dark:text-sky-300",
    dot: "bg-sky-500 dark:bg-sky-400",
    indent: "ms-0",
    font: "text-2xl font-bold",
    texture: lightMesh,
  },
  3: {
    bar: "border-s-emerald-500 dark:border-s-emerald-400",
    lead: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500 dark:bg-emerald-400",
    indent: "ms-[0.9375rem]",
    font: "text-xl font-bold",
    texture: diagonalNoise,
  },
  4: {
    bar: "border-s-orange-500 dark:border-s-orange-400",
    lead: "text-orange-700 dark:text-orange-300",
    dot: "bg-orange-500 dark:bg-orange-400",
    indent: "ms-[1.875rem]",
    font: "text-lg font-semibold",
    texture: subtleDots,
  },
  5: {
    bar: "border-s-rose-500 dark:border-s-rose-400",
    lead: "text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500 dark:bg-rose-400",
    indent: "ms-[2.8125rem]",
    font: "text-base font-semibold",
    texture: gridNoise,
  },
  6: {
    bar: "border-s-amber-500 dark:border-s-amber-400",
    lead: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500 dark:bg-amber-400",
    indent: "ms-[3.75rem]",
    font: "text-sm font-medium",
    texture: subtleFreckles,
  },
};