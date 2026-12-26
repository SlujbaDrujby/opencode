/**
 * Audit des chaines de l'interface du formulaire, dans les 16 langues.
 *
 * Detecte les caracteres d'un alphabet etranger dans la section `forms` :
 * une traduction meleee (amharique dans le tadjik, russe dans le georgien)
 * trahit une hallucination du modele et doit etre refaite.
 *
 * Usage : node scripts/audit-formulaire-i18n.mjs
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

const LOCALES = [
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

let problemes = 0;

for (const locale of LOCALES) {
  const chemin = join("src", "messages", `${locale}.json`);
  const json = JSON.parse(readFileSync(chemin, "utf8"));
  const forms = json.forms;

  const paires = [];
  for (const [cle, valeur] of Object.entries(forms)) {
    if (typeof valeur === "string") paires.push([cle, valeur]);
    else if (valeur && typeof valeur === "object") {
      for (const [sous, v] of Object.entries(valeur)) {
        if (typeof v === "string") paires.push([`${cle}.${sous}`, v]);
      }
    }
  }

  const alertes = [];
  for (const [cle, valeur] of paires) {
    for (const [nom, re] of Object.entries(ALPHABETS)) {
      if (nom === "latin") continue;
      if (ATTENDU[locale].includes(nom)) continue;
      const m = valeur.match(new RegExp(re, "g"));
      if (m) {
        const exemples = [...new Set(m)].slice(0, 5).join(" ");
        alertes.push(`${cle} : alphabet ${nom} (${exemples})`);
      }
    }
  }

  if (alertes.length === 0) {
    console.log(`[${locale}] OK — ${paires.length} chaînes`);
  } else {
    problemes += alertes.length;
    console.log(`[${locale}] ${alertes.length} problème(s) :`);
    for (const a of alertes) console.log(`    - ${a}`);
  }
}

console.log(problemes === 0 ? "\nAucune chaîne contaminée." : `\n${problemes} chaîne(s) à reprendre.`);
