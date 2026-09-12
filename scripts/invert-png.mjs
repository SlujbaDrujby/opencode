import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";

const SRC_DIR = "data/documents";
const OUT_DIR = "public/documents";

function usage() {
  console.log(
    "Инвертирует PNG-страницу PDF-скана для тёмной темы сайта и кладёт в public/documents/."
  );
  console.log("Использование: node scripts/invert-png.mjs <page_n> [--input Путь|--output Имя|--dry]");
  console.log("");
  console.log("  page_n   номер печатной страницы (напр. 67 или 16).");
  console.log("           По умолчанию берёт data/documents/page_<n>.png");
  console.log("           и пишет public/documents/page_<n>_web_inv.png");
  console.log("  --input  явный путь к исходному PNG (иначе стандартный минус 'data/documents/')");
  console.log("  --output имя выходного файла (иначе page_<n>_web_inv.png)");
  console.log("  --dry    только показать, что сделает, без записи");
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  usage();
  process.exit(args.length === 0 ? 1 : 0);
}

const n = args[0];
const inputIdx = args.indexOf("--input");
const outputIdx = args.indexOf("--output");
let input = inputIdx >= 0 ? args[inputIdx + 1] : "";
let output = outputIdx >= 0 ? args[outputIdx + 1] : "";

if (!input) input = path.join(SRC_DIR, `page_${n}.png`);
if (!output) output = `page_${n}_web_inv.png`;

if (!fs.existsSync(input)) {
  console.error(`Исходник не найден: ${input}`);
  process.exit(1);
}

const outPath = path.join(OUT_DIR, output);
console.log(`in : ${input}`);
console.log(`out: ${outPath}`);
if (args.includes("--dry")) {
  console.log("dry-run, ничего не записано");
  process.exit(0);
}

try {
  const buf = await sharp(input).greyscale().negate().png().toBuffer();
  fs.writeFileSync(outPath, buf);
  const meta = await sharp(buf).metadata();
  console.log(`OK ${meta.width}x${meta.height} -> ${outPath}`);
} catch (e) {
  console.error(`Ошибка: ${e.message}`);
  process.exit(1);
}