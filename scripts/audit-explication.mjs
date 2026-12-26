/**
 * Audit des explications des fondements juridiques.
 *
 * Les fichiers sont dans le dossier de chaque formulaire, nommes
 * « explication.<langue>.md ». Verifie pour chaque langue :
 *   - les cinq sections numerotees sont la ;
 *   - le jeu de liens est identique a celui du FR, URL par URL ;
 *   - aucun caractere chinois, aucun U+FFFD, aucune mojibake ;
 *   - aucun caractere d'un alphabet etranger ;
 *   - le volume reste comparable a celui du FR.
 *
 * Usage : node scripts/audit-explication.mjs
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DOSSIER = "data/forms/allocations-mensuelles";

const LANGUES = [
  "fr",
  "en",
  "es",
  "uk",
  "ar",
  "fa",
  "ps",
  "tr",
  "ka",
  "ru",
  "hy",
  "tg",
  "am",
  "ce",
  "kk",
  "pt",
];

const ALPHABETS = {
  latin: /[A-Za-zÀ-ÿ]/,
  cyrillic: /[Ѐ-ӿ]/,
  arabic: /[؀-ۿݐ-ݿ]/,
  georgian: /[Ⴀ-ჿ]/,
  armenian: /[԰-֏]/,
  ethiopic: /[ሀ-፿]/,
  cjk: /[　-〿㐀-䶿一-鿿豈-﫿]/,
};

const ATTENDU = {
  fr: ["latin"],
  en: ["latin"],
  es: ["latin"],
  pt: ["latin"],
  tr: ["latin"],
  uk: ["cyrillic"],
  ru: ["cyrillic"],
  kk: ["cyrillic"],
  tg: ["cyrillic"],
  ce: ["cyrillic"],
  ar: ["arabic"],
  fa: ["arabic"],
  ps: ["arabic"],
  ka: ["georgian"],
  hy: ["armenian"],
  am: ["ethiopic"],
};

/** Mots russes transcrits : le chechen en a Heritage, on le verifie. */
const MOTS_RUSSES = [
  "Заявитель",
  "Заявление",
  "Получатель",
  "Отправитель",
  "Прилагаю",
  "Уважаемый",
  "Требуется",
  "Деньги",
  "Доход",
  "Помощь",
  "Работа",
  "Место",
  "Год",
  "Месяц",
  "Ребёнок",
  "Выплата",
  "Ежемесячн",
  "Обращение",
  "Уведомление",
  "Документы",
  "Подпись",
  "Подача",
  "Электронн",
  "Йаздина",
  "Декъар",
  "Тема",
  "Номер",
  "Опера",
  "заявлени",
  "йогӏу",
  "соьга",
];

function urls(txt) {
  return [...txt.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).sort();
}

function sections(txt) {
  return [...txt.matchAll(/^##\s+(\d+)\./gm)].map((m) => m[1]);
}

function mots(txt) {
  return txt.split(/\s+/).filter(Boolean).length;
}

const fr = readFileSync(join(DOSSIER, "explication.fr.md"), "utf8");
const refUrls = urls(fr);
const refSections = sections(fr);
const refMots = mots(fr);

let problemes = 0;

for (const langue of LANGUES) {
  const chemin = join(DOSSIER, `explication.${langue}.md`);
  if (!existsSync(chemin)) {
    console.log(`[${langue}] FICHIER MANQUANT`);
    problemes += 1;
    continue;
  }

  const txt = readFileSync(chemin, "utf8");
  const alertes = [];

  const sec = sections(txt);
  if (sec.join(",") !== refSections.join(",")) {
    alertes.push(`sections ${sec.join(",")} au lieu de ${refSections.join(",")}`);
  }

  const mesUrls = urls(txt);
  const manquantes = refUrls.filter((u) => !mesUrls.includes(u));
  const enTrop = mesUrls.filter((u) => !refUrls.includes(u));
  if (manquantes.length || enTrop.length) {
    alertes.push(
      `URL : manquantes [${manquantes.join(", ")}] en trop [${enTrop.join(", ")}]`
    );
  }

  if (ALPHABETS.cjk.test(txt)) alertes.push("caracteres chinois dans le texte");
  if (txt.includes(String.fromCharCode(0xfffd))) alertes.push("caractere de remplacement U+FFFD");
  if (/Ã.|â€|Ð.|Ñ./.test(txt)) alertes.push("mojibake (encodage casse)");

  for (const [nom, re] of Object.entries(ALPHABETS)) {
    if (nom === "latin" || nom === "cjk") continue;
    if (ATTENDU[langue].includes(nom)) continue;
    const m = txt.match(new RegExp(re, "g"));
    if (m) {
      const exemples = [...new Set(m)].slice(0, 6).join(" ");
      alertes.push(`alphabet ${nom} : ${exemples}`);
    }
  }

  if (langue === "ce" || langue === "tg") {
    const motsDuTexte = txt.toLowerCase().split(/[^\p{L}]+/u);
    for (const mot of MOTS_RUSSES) {
      if (motsDuTexte.includes(mot.toLowerCase())) {
        alertes.push(`mot russe « ${mot} » dans un texte non russe`);
      }
    }
  }

  const ratio = mots(txt) / refMots;
  if (ratio < 0.6 || ratio > 1.6) {
    alertes.push(`volume ${Math.round(ratio * 100)} % du FR (${mots(txt)} mots contre ${refMots})`);
  }

  if (alertes.length === 0) {
    console.log(`[${langue}] OK — ${sec.length} sections, ${mesUrls.length} liens, ${Math.round(ratio * 100)} % du FR`);
  } else {
    problemes += alertes.length;
    console.log(`[${langue}] ${alertes.length} problème(s) :`);
    for (const a of alertes) console.log(`    - ${a}`);
  }
}

console.log(
  problemes === 0
    ? "\nToutes les explications sont conformes."
    : `\n${problemes} problème(s) à corriger.`
);
