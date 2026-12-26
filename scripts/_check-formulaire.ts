/**
 * Controle des modeles de lettre dans les 16 langues.
 *
 * Verifie, pour chaque `modele.<lang>.md` :
 *   - les marqueurs de blocs sont identiques au FR, caractere par caractere ;
 *   - les placeholders `{{CHAMP}}` sont les memes, bloc par bloc ;
 *   - les URL sont les memes, ni ajoutees ni modifiees ;
 *   - le nombre de points `#.` est le meme ;
 *   - aucun caractere chinois, aucun U+FFFD, aucune mojibake ;
 *   - aucun caractere d'un autre alphabet que celui de la langue (le latin est
 *     toujours accepte : les noms propres francais restent en francais) ;
 *   - `verifierModele` ne signale aucune alerte ;
 *   - le volume de texte reste comparable a celui du FR.
 *
 * Usage : npx tsx scripts/_check-formulaire.ts
 */

import { existsSync, readFileSync } from "node:fs";
import {
  parseBlocs,
  rendreLettre,
  verifierModele,
  versTextePlat,
  type Bloc,
  type Modele,
  type Valeurs,
} from "../src/lib/forms/blocks";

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

/**
 * Alphabet attendu par langue. Le latin est toujours autorise : les noms
 * propres (« Cellule migrants », « Departement de Maine-et-Loire ») restent
 * en francais dans toutes les traductions.
 */
const ALPHABETS: Record<string, RegExp> = {
  latin: /[A-Za-zÀ-ÿ]/,
  cyrillic: /[Ѐ-ӿ]/,
  arabic: /[؀-ۿݐ-ݿ]/,
  georgian: /[Ⴀ-ჿ]/,
  armenian: /[԰-֏]/,
  ethiopic: /[ሀ-፿]/,
  cjk: /[　-〿㐀-䶿一-鿿豈-﫿]/,
};

const ATTENDU: Record<string, string[]> = {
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

/**
 * Mots franchement russes : leur presence dans une traduction non russe
 * signale une translitteration du russe (cas observe sur le chechen et le
 * tadjik, ou l'agent a transcrit le texte cyrillique sans le traduire).
 * Le controle ne porte que sur ces deux langues : en ukrainien et en kazakh,
 * beaucoup de mots sont communs avec le russe et declencheraient des
 * faux positifs.
 */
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
  "Способ",
  "Электронн",
  "Йаздина",
  "Декъар",
  "Тема",
  "Номер",
];
const modele = JSON.parse(readFileSync(`${DOSSIER}/modele.json`, "utf8")) as Modele;

const vals: Valeurs = {
  ...modele.valeurs_initiales,
  NOM: "Dupont",
  PRENOM: "Camille",
  ADRESSE: "12 rue des Lilas",
  CODE_POSTAL: "49300",
  VILLE: "Cholet",
  EMAIL: "camille@example.org",
  TEL: "06 12 34 56 78",
  ENFANT_PRENOM: "Julie",
  ENFANT_NOM: "Dupont",
  LIEN_PARENTE: "mere",
  MOIS: "11",
  ANNEE: "2026",
  LIEU: "Cholet",
  DATE: "2026-11-10",
  REVENU: "0 €",
  DROIT_TRAVAIL: true,
  RESIDENT_ETRANGER: true,
  COMPTE: "non",
};

function marqueurs(blocs: Record<string, Bloc>): string[] {
  return Object.keys(blocs).map((id) => blocs[id].meta);
}

function placeholders(blocs: Record<string, Bloc>): string[][] {
  return Object.values(blocs).map((b) =>
    [...b.texte.matchAll(/\{\{([A-Z_0-9]+)\}\}/g)].map((m) => m[1])
  );
}

function urls(blocs: Record<string, Bloc>): string[] {
  return Object.values(blocs)
    .flatMap((b) => [...b.texte.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]))
    .sort();
}

function points(blocs: Record<string, Bloc>): number {
  return Object.values(blocs).reduce(
    (n, b) => n + b.texte.split("\n").filter((l) => /^\s*#\./.test(l)).length,
    0
  );
}

function mots(texte: string): number {
  return texte.split(/\s+/).filter(Boolean).length;
}

const frBlocs = parseBlocs(readFileSync(`${DOSSIER}/modele.fr.md`, "utf8"));
const refMarqueurs = marqueurs(frBlocs);
const refPlaceholders = placeholders(frBlocs);
const refUrls = urls(frBlocs);
const refPoints = points(frBlocs);
const refMots = mots(rendreLettre(frBlocs, modele.ordre, vals, { champs: modele.champs, langue: "fr" }));

let problemes = 0;

for (const langue of LANGUES) {
  const chemin = `${DOSSIER}/modele.${langue}.md`;
  if (!existsSync(chemin)) {
    console.log(`[${langue}] FICHIER MANQUANT`);
    problemes += 1;
    continue;
  }

  const brut = readFileSync(chemin, "utf8");
  const blocs = parseBlocs(brut);
  const alertes: string[] = [];

  // 1. Marqueurs identiques au FR.
  const mesMarqueurs = marqueurs(blocs);
  if (mesMarqueurs.length !== refMarqueurs.length) {
    alertes.push(`nombre de blocs ${mesMarqueurs.length} au lieu de ${refMarqueurs.length}`);
  } else {
    mesMarqueurs.forEach((m, i) => {
      if (m !== refMarqueurs[i]) alertes.push(`marqueur different : ${m}`);
    });
  }

  // 2. Placeholders identiques bloc par bloc.
  const mesPlaceholders = placeholders(blocs);
  mesPlaceholders.forEach((liste, i) => {
    const ref = refPlaceholders[i] ?? [];
    if ([...liste].sort().join(",") !== [...ref].sort().join(",")) {
      alertes.push(`placeholders du bloc ${i} : ${liste.join(",")} au lieu de ${ref.join(",")}`);
    }
  });

  // 3. URL inchangees.
  const mesUrls = urls(blocs);
  if ([...new Set(mesUrls)].join("|") !== [...new Set(refUrls)].join("|")) {
    alertes.push(
      `URL : ${mesUrls.filter((u) => !refUrls.includes(u)).join(", ")} / manquantes ${refUrls.filter((u) => !mesUrls.includes(u)).join(", ")}`
    );
  }

  // 4. Nombre de points demandes.
  if (points(blocs) !== refPoints) {
    alertes.push(`${points(blocs)} points « #. » au lieu de ${refPoints}`);
  }

  // 5. Artefacts.
  const corps = brut
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("<!--B:"))
    .map((l) => l.replace(/\{\{[A-Z_0-9]+\}\}/g, ""))
    .join("\n");
  if (ALPHABETS.cjk.test(corps)) alertes.push("caracteres chinois dans le texte");
  if (corps.includes(String.fromCharCode(0xfffd))) alertes.push("caractere de remplacement U+FFFD");
  if (/Ã.|â€|Ð.|Ñ./.test(corps)) alertes.push("mojibake (encodage casse)");

  // 6. Melange d'alphabet.
  const interdits = Object.keys(ALPHABETS).filter(
    (a) => a !== "cjk" && a !== "latin" && !ATTENDU[langue].includes(a)
  );
  for (const a of interdits) {
    const m = corps.match(new RegExp(ALPHABETS[a], "g"));
    if (m) {
      const exemples = [...new Set(m)].slice(0, 6).join(" ");
      alertes.push(`caracteres d'un autre alphabet (${a}) : ${exemples}`);
    }
  }

  // 7. Termes russes transcrits dans une autre langue cyrillique.
  if (langue === "ce" || langue === "tg") {
    for (const mot of MOTS_RUSSES) {
      const mots = corps.toLowerCase().split(/[^\p{L}]+/u);
      const trouve = mots.includes(mot.toLowerCase());
      if (trouve) alertes.push(`mot russe « ${mot} » dans un texte non russe`);
    }
  }
  // 8. Coherence du modele.
  for (const a of verifierModele(modele, blocs)) alertes.push(`modele : ${a}`);

  // 9. Volume comparable.
  const motsTexte = mots(
    rendreLettre(blocs, modele.ordre, vals, { champs: modele.champs, langue })
  );
  const ratio = motsTexte / refMots;
  if (ratio < 0.55 || ratio > 1.9) {
    alertes.push(`volume ${Math.round(ratio * 100)} % du FR (${motsTexte} mots contre ${refMots})`);
  }

  if (alertes.length === 0) {
    console.log(`[${langue}] OK — ${Object.keys(blocs).length} blocs, ${motsTexte} mots (${Math.round(ratio * 100)} % du FR)`);
  } else {
    problemes += alertes.length;
    console.log(`[${langue}] ${alertes.length} problème(s) :`);
    for (const a of alertes) console.log(`    - ${a}`);
  }
}

console.log(
  problemes === 0
    ? "\nTous les modeles sont conformes."
    : `\n${problemes} problème(s) à corriger.`
);

if (process.argv.includes("--detail")) {
  for (const langue of LANGUES) {
    const chemin = `${DOSSIER}/modele.${langue}.md`;
    if (!existsSync(chemin)) continue;
    const blocs = parseBlocs(readFileSync(chemin, "utf8"));
    console.log(`\n================ ${langue.toUpperCase()} ================\n`);
    console.log(rendreLettre(blocs, modele.ordre, vals, { champs: modele.champs, langue }));
  }
  console.log("\n================ TEXTE PLAT (FR) ================\n");
  console.log(versTextePlat(rendreLettre(frBlocs, modele.ordre, vals, { champs: modele.champs, langue: "fr" })));
}
