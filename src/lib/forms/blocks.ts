/**
 * Moteur de rendu du modele de lettre.
 *
 * Le modele est un fichier Markdown balise par des marqueurs de blocs :
 *
 *     <!--B:07-demande | type=demande | quand=champ:SECOURS_EPUISE=vrai | champs=A,B-->
 *
 * Regles appliquees, dans cet ordre imperatif :
 *
 *  1. `{{#if CHAMP}}texte{{/if}}`     fragment conditionnel, retire avant toute
 *                                     numerotation. `{{#if CHAMP=valeur}}` teste
 *                                     l'egalite avec la valeur saisie.
 *  2. `#.`                       sentinelle de numerotation : le numero est attribue
 *                               d'apres la composition reelle du bloc, donc un item
 *                               conditionnel peut disparaitre sans laisser de trou
 *  3. `{{CHAMP}}`                substitution, en dernier : une valeur saisie par
 *                               l'utilisateur ne peut donc pas casser la structure
 *  4. `<Br>` / `<br>`            retours a la ligne forces de l'en-tete
 *
 * Ce module ne depend ni de Node ni du navigateur : il est utilise tel quel par le
 * serveur (generation du PDF) et par le client (apercu).
 */

import { formaterDate, nomMois } from "./formats";

export type Valeur = string | boolean | undefined;
export type Valeurs = Record<string, Valeur>;

export type Condition = {
  champ: string;
  op: "==" | "!=";
  /** true / false pour un champ booleen, une chaine pour un champ a choix. */
  valeur: true | false | string;
};

export type TypeBloc =
  | "header"
  | "objet"
  | "situation"
  | "demande"
  | "motif_juridique"
  | "procedure"
  | "pieces"
  | "signature";

export type BlocDef = {
  titre: string;
  type: TypeBloc;
  quand: Condition[];
  champs: string[];
};

export type TypeChamp =
  | "texte"
  | "email"
  | "date"
  | "booleen"
  | "mds"
  | "select"
  | "choix"
  | "mois";

/**
 * Une option d'un champ a choix : la valeur voyage dans le formulaire, le
 * libelle est traduit. `fr` fait autorite, les autres langues sont lues par
 * l'interface et par la lettre redigee dans cette langue.
 */
export type Option = {
  valeur: string;
  libelles: Record<string, string>;
  /**
   * Forme employee dans la lettre. Elle peut differer de l'interface : le
   * libelle d'une option se place en milieu de phrase dans une lettre
   * (« mere de l'enfant »), mais se presente avec une majuscule dans un
   * formulaire (« Mere »).
   */
  libelle_lettre?: Record<string, string>;
};

export type Champ = {
  id: string;
  libelle_fr: string;
  type: TypeChamp;
  requis: boolean;
  /** Champ parent : "PARENT" (vrai) ou "PARENT=valeur" (egalite). */
  quand?: string;
  remarque?: string;
  /** Champ utile a l'interface mais absent de la lettre (MDS_ID pilote l'email). */
  dans_lettre?: boolean;
  /** Options d'un champ `choix` ou `select`. */
  options?: Option[];
  /** Saisie sur plusieurs lignes (liste de pieces, precision). */
  multiligne?: boolean;
};

export type Groupe = {
  id: string;
  titre_fr: string;
  champs: string[];
};

export type Cote = {
  marges: string;
  police_pt: number;
  interligne: number;
};

export type Modele = {
  id: string;
  titre: string;
  statut: string;
  perimetre: string;
  cote: Cote;
  /** Ordre des blocs de la version complete. */
  ordre: string[];
  /** Ordre des blocs de la version courte. */
  ordre_reduit: string[];
  groupes: Groupe[];
  champs: Champ[];
  blocs: Record<string, BlocDef>;
  /** Valeurs proposees a l'ouverture : destinataire, montant, besoin... */
  valeurs_initiales?: Record<string, string>;
  /** Objet du courriel, par langue. Les groupes `{{CHAMP}}` y sont substitues. */
  sujet?: Record<string, string>;
};

export type ServiceMds = {
  id: string;
  nom: string;
  commune: string;
  adresse: string;
  cp_ville: string;
  telephone: string;
  email: string;
  email_statut: "verifie" | "a-renseigner";
  email_source: string;
  page_officielle: string;
  site_annexe?: string;
  remarque?: string;
  verifie_le: string;
};

export type Bloc = { id: string; meta: string; texte: string };

/**
 * Contexte de rendu : il permet de traduire une valeur en libelle (options d'un
 * champ a choix, nom d'un mois) dans la langue du modele rendu.
 */
export type Contexte = {
  /** Champs declares : sert a retrouver le type et les options d'un champ. */
  champs?: Champ[];
  /** Langue du modele rendu : fr, ru... */
  langue?: string;
};

const MARQUEUR = /^<!--B:([A-Za-z0-9-]+)\s*\|([\s\S]*?)-->\s*$/;

/** Separe le .md du modele en blocs. Ce qui precede le premier marqueur est ignore. */
export function parseBlocs(md: string): Record<string, Bloc> {
  const blocs: Record<string, Bloc> = {};
  const lignes = md.split(/\r?\n/);
  let id: string | null = null;
  let meta = "";
  let buffer: string[] = [];

  const cloturer = () => {
    if (id !== null) {
      blocs[id] = { id, meta, texte: buffer.join("\n").trim() };
    }
    id = null;
    meta = "";
    buffer = [];
  };

  for (const ligne of lignes) {
    const m = MARQUEUR.exec(ligne.trim());
    if (m) {
      cloturer();
      id = m[1];
      meta = m[2].trim();
      continue;
    }
    if (id !== null) buffer.push(ligne);
  }
  cloturer();
  return blocs;
}

/**
 * Conditions portees par le marqueur du bloc.
 * `quand=champ:X=vrai` / `quand=champ:X!=vrai` pour un booleen,
 * `quand=champ:X=email` / `quand=champ:X!=email` pour un champ a choix.
 */
function conditionsDuMarqueur(meta: string): Condition[] {
  const out: Condition[] = [];
  const re = /quand=champ:([A-Z_0-9]+)(=|!=)([A-Za-z0-9_-]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(meta)) !== null) {
    out.push({
      champ: m[1],
      op: m[2] === "=" ? "==" : "!=",
      valeur: valeurConditionnelle(m[3]),
    });
  }
  return out;
}

function valeurConditionnelle(brut: string): true | false | string {
  if (brut === "vrai") return true;
  if (brut === "faux") return false;
  return brut;
}

function typeDuMarqueur(bloc: Bloc): string {
  return /type=([a-z_]+)/.exec(bloc.meta)?.[1] ?? "";
}

function champsDuMarqueur(bloc: Bloc): string[] {
  return (bloc.meta.match(/champs=([^|]*)/)?.[1] ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
}

export function conditionsActives(conds: Condition[], vals: Valeurs): boolean {
  return conds.every((c) => {
    const v = vals[c.champ];
    if (typeof c.valeur === "boolean") {
      const estVrai = v === true || v === "true";
      return c.op === "==" ? estVrai === c.valeur : estVrai !== c.valeur;
    }
    const reel = v === undefined || v === null ? "" : String(v);
    return c.op === "==" ? reel === c.valeur : reel !== c.valeur;
  });
}

export function blocActif(bloc: Bloc, vals: Valeurs): boolean {
  return conditionsActives(conditionsDuMarqueur(bloc.meta), vals);
}

/** Condition d'affichage d'un champ : `PARENT` ou `PARENT=valeur`. */
export function champActif(champ: Champ, vals: Valeurs): boolean {
  if (!champ.quand) return true;
  const i = champ.quand.indexOf("=");
  if (i === -1) {
    const v = vals[champ.quand];
    return v === true || v === "true";
  }
  const parent = champ.quand.slice(0, i);
  const attendu = champ.quand.slice(i + 1);
  const v = vals[parent];
  if (attendu === "vrai") return v === true || v === "true";
  if (attendu === "faux") return !(v === true || v === "true");
  return v !== undefined && v !== null && String(v) === attendu;
}

const FRAGMENT = /\{\{#if ([A-Z_0-9]+)(?:=([A-Za-z0-9_-]+))?\}\}([\s\S]*?)\{\{\/if\}\}/g;

function fragmentActif(champ: string, attendu: string | undefined, vals: Valeurs): boolean {
  const v = vals[champ];
  if (attendu === undefined) return v === true || v === "true";
  if (attendu === "vrai") return v === true || v === "true";
  if (attendu === "faux") return !(v === true || v === "true");
  return v !== undefined && v !== null && String(v) === attendu;
}

/**
 * Etape 1 : retire les fragments conditionnels.
 *
 * Une ligne qui ne portait qu'un fragment est supprimee entiere, retour a la ligne
 * compris. Sans cela, la ligne vide restante couperait l'enumeration en deux et le
 * rendu Markdown renumeroterait la seconde partie a partir de 1.
 */
function resoudreConditionnels(texte: string, vals: Valeurs): string {
  const sortie: string[] = [];

  for (const ligne of texte.split("\n")) {
    let retire = false;
    const resolue = ligne.replace(
      FRAGMENT,
      (_m, champ: string, attendu: string | undefined, contenu: string) => {
        if (fragmentActif(champ, attendu, vals)) return contenu;
        retire = true;
        return "";
      }
    );

    // Fragment seul sur sa ligne et condition fausse : la ligne disparait.
    if (retire && resolue.trim() === "") continue;
    sortie.push(resolue);
  }

  return sortie.join("\n");
}

/**
 * Etape 2 : attribue les numeros.
 * Une ligne commencant par `#.` recoit sa position parmi les lignes `#.` du bloc.
 * C'est ce qui permet a l'item conditionnel В« commission ad-hoc В» de rester en 2e
 * position, que la limite soit ou non epuisee.
 */
function numeroter(texte: string): string {
  let n = 0;
  return texte
    .split("\n")
    .map((ligne) => {
      if (!/^\s*#\./.test(ligne)) return ligne;
      n += 1;
      return ligne.replace(/^(\s*)#\./, `$1${n}.`);
    })
    .join("\n");
}

/**
 * Champs dont la valeur est une liste : le retour a la ligne fait partie du sens,
 * il est donc conserve. Partout ailleurs, une valeur tient sur une ligne.
 */
const CHAMPS_MULTILIGNES = new Set(["PIECES"]);

/**
 * Etape 3 : substitution, en tout dernier.
 *
 * La valeur est neutralisee avant d'entrer dans le Markdown : les retours a la ligne,
 * les marqueurs de liste et le HTML saisis au clavier ne doivent pas pouvoir
 * reformater la lettre, ni la faire diverger du modele imprime.
 */
function neutraliser(v: string, garderLignes: boolean): string {
  const texte = garderLignes ? v.replace(/\r\n?/g, "\n") : v.replace(/\r\n?/g, "\n").replace(/\n/g, " ");
  return texte
    .replace(/[<>]/g, (c) => (c === "<" ? "&lt;" : "&gt;"))
    .replace(/`/g, "'")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function libelleOption(opt: Option, langue: string): string {
  const lettre = opt.libelle_lettre?.[langue] ?? opt.libelle_lettre?.fr;
  if (lettre) return lettre;
  return opt.libelles[langue] ?? opt.libelles.fr ?? opt.valeur;
}

function substituer(texte: string, vals: Valeurs, ctx: Contexte): string {
  const parId = new Map((ctx.champs ?? []).map((c) => [c.id, c]));
  const langue = ctx.langue ?? "fr";

  return texte.replace(/\{\{([A-Z_0-9]+)\}\}/g, (_m, champ: string) => {
    const v = vals[champ];
    if (v === undefined || v === null) return "";

    const def = parId.get(champ);
    if (def?.type === "choix" || def?.type === "select") {
      const opt = def.options?.find((o) => o.valeur === String(v));
      if (!opt) return "";
      return neutraliser(libelleOption(opt, langue), false);
    }
    if (def?.type === "mois") {
      return nomMois(String(v), langue);
    }
    if (def?.type === "date") {
      return formaterDate(String(v), langue);
    }

    if (typeof v === "boolean") return v ? "oui" : "non";
    return neutraliser(String(v), CHAMPS_MULTILIGNES.has(champ));
  });
}

/**
 * Normalise une saisie : une seule ligne, sans retour chariot ni tabulation.
 * Reserve aux champs courts ; PIECES garde ses lignes (une piece par ligne).
 *
 * Les espaces de debut et de fin ne sont volontairement pas retires : la fonction
 * tourne a chaque frappe, et un trim() ici supprimerait le separateur de l'instant
 * ou il est saisi, rendant impossible d'ecrire "Ivanov Serge". Les bords sont
 * rognes plus tard, au rendu de la lettre (cf. neutraliser / rendreBloc).
 */
export function assainir(valeur: string): string {
  return valeur.replace(/\r\n?/g, "\n").replace(/\t/g, " ").replace(/[ \t]*\n[ \t]*/g, " ");
}

/** Saisie multi-lignes : on garde les lignes, on neutralise le reste. */
export function assainirLignes(valeur: string): string {
  return valeur
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    .split("\n")
    .map((l) => l.replace(/[<>]/g, (c) => (c === "<" ? "&lt;" : "&gt;")))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}

/**
 * Applique la substitution a un texte hors lettre : l'objet du courriel, par
 * exemple, reprend les memes champs que le corps.
 */
export function rendreValeur(texte: string, vals: Valeurs, ctx: Contexte = {}): string {
  return substituer(texte, vals, ctx);
}

export function rendreBloc(bloc: Bloc, vals: Valeurs, ctx: Contexte = {}): string {
  return substituer(numeroter(resoudreConditionnels(bloc.texte, vals)), vals, ctx)
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Assemble la lettre : blocs retenus, dans l'ordre demande, separes par une ligne vide. */
export function rendreLettre(
  blocs: Record<string, Bloc>,
  ordre: string[],
  vals: Valeurs,
  ctx: Contexte = {}
): string {
  const morceaux: string[] = [];
  for (const id of ordre) {
    const bloc = blocs[id];
    if (!bloc || !blocActif(bloc, vals)) continue;
    const texte = rendreBloc(bloc, vals, ctx);
    if (texte) morceaux.push(texte);
  }
  return morceaux.join("\n\n");
}

/** Liste des blocs effectivement retenus, dans l'ordre, avec leur identifiant. */
export function blocsRetenus(
  blocs: Record<string, Bloc>,
  ordre: string[],
  vals: Valeurs,
  ctx: Contexte = {}
): { id: string; bloc: Bloc; texte: string }[] {
  const out: { id: string; bloc: Bloc; texte: string }[] = [];
  for (const id of ordre) {
    const bloc = blocs[id];
    if (!bloc || !blocActif(bloc, vals)) continue;
    const texte = rendreBloc(bloc, vals, ctx);
    if (texte) out.push({ id, bloc, texte });
  }
  return out;
}

/** Champs effectivement consommes par les blocs retenus, dedoublonnes et dans l'ordre. */
export function champsUtilises(
  blocs: Record<string, Bloc>,
  ordre: string[],
  vals: Valeurs
): string[] {
  const out: string[] = [];
  for (const { id } of blocsRetenus(blocs, ordre, vals)) {
    for (const c of champsDuMarqueur(blocs[id])) {
      if (!out.includes(c)) out.push(c);
    }
  }
  return out;
}

/**
 * Version texte plat d'une lettre : ce qui part dans le corps d'un courriel ou
 * dans le presse-papiers. Le Markdown est demoli, les liens sont conserves avec
 * leur cible (l'administration doit pouvoir ouvrir les textes cites).
 */
export function versTextePlat(md: string): string {
  let s = md.replace(/\r\n?/g, "\n");
  s = s.replace(/<!--[\s\S]*?-->/g, "");
  s = s.replace(/<\/?Br\s*\/?>/gi, "\n");
  s = s.replace(/<\/?br\s*\/?>/g, "\n");
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1 ($2)");
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, "$1");
  s = s.replace(/\*\*([^*]+)\*\*/g, "$1");
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2");
  s = s.replace(/`([^`]+)`/g, "$1");
  s = s.replace(/^#{1,6}\s+/gm, "");
  s = s.replace(/^\s*>\s?/gm, "");
  s = s.replace(/^\s*[-*+]\s+/gm, "• ");
  s = s.replace(/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/gm, "");
  s = s.replace(/^\s*\|(.+)\|\s*$/gm, (_m, row: string) =>
    row
      .split("|")
      .map((c) => c.trim())
      .join(" | ")
  );
  s = s.replace(/^\s*---+\s*$/gm, "");
  s = s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  s = s.replace(/[ \t]+$/gm, "");
  s = s.replace(/\n{3,}/g, "\n\n");
  return s.trim();
}

/** Controle de coherence entre le .md et le .json. A afficher en developpement. */
export function verifierModele(
  modele: Modele,
  blocs: Record<string, Bloc>
): string[] {
  const alertes: string[] = [];
  const add = (a: string) => alertes.push(a);

  // 1. Les deux ordres doivent decrire le meme jeu de blocs.
  for (const id of modele.ordre) if (!blocs[id]) add(`Bloc declare mais absent du .md : ${id}`);
  for (const id of modele.ordre_reduit) {
    if (!blocs[id]) add(`Bloc declare dans ordre_reduit mais absent du .md : ${id}`);
  }
  for (const id of Object.keys(blocs)) {
    if (!modele.ordre.includes(id)) add(`Bloc present dans le .md mais hors de l'ordre : ${id}`);
  }
  for (const id of modele.ordre_reduit) {
    if (!modele.ordre.includes(id)) add(`ordre_reduit contient un bloc absent de l'ordre : ${id}`);
  }
  for (const id of modele.ordre) {
    const def = modele.blocs[id];
    if (!def) {
      add(`Bloc absent du JSON des blocs : ${id}`);
      continue;
    }
    if (typeDuMarqueur(blocs[id]) !== def.type) {
      add(
        `Type divergent entre le .md (${typeDuMarqueur(blocs[id])}) et le JSON (${def.type}) : ${id}`
      );
    }
  }

  // 2. Champs : declarations, references, et couverture par un groupe.
  const connus = new Set(modele.champs.map((c) => c.id));
  const utilises = new Set<string>();
  for (const id of Object.keys(blocs)) {
    for (const c of champsDuMarqueur(blocs[id])) utilises.add(c);
  }
  for (const id of Object.keys(blocs)) {
    for (const c of champsDuMarqueur(blocs[id])) {
      if (!connus.has(c)) add(`Champ reference dans le .md mais absent du JSON : ${c} (${id})`);
    }
    for (const m of blocs[id].texte.matchAll(/\{\{([A-Z_0-9]+)\}\}/g)) {
      if (!connus.has(m[1])) add("{{" + m[1] + "}} sans champ declare (bloc " + id + ")");
    }
    for (const m of blocs[id].texte.matchAll(/\{\{#if ([A-Z_0-9]+)(?:=([A-Za-z0-9_-]+))?\}\}/g)) {
      if (!connus.has(m[1])) add("{{#if " + m[1] + "}} sans champ declare (bloc " + id + ")");
    }
  }
  for (const champ of modele.champs) {
    if (champ.dans_lettre === false) continue;
    if (!utilises.has(champ.id)) add(`Champ declare mais jamais utilise par le modele : ${champ.id}`);
  }

  // 3. Options des champs a choix.
  for (const champ of modele.champs) {
    if (champ.type !== "choix" && champ.type !== "select") continue;
    if (!champ.options || champ.options.length === 0) {
      add(`Champ ${champ.id} : type ${champ.type} sans options`);
      continue;
    }
    for (const opt of champ.options) {
      if (!opt.libelles.fr) add(`Option ${opt.valeur} de ${champ.id} : libelle francais manquant`);
      if (opt.libelle_lettre && !opt.libelle_lettre.fr) {
        add(`Option ${opt.valeur} de ${champ.id} : libelle de lettre francais manquant`);
      }
    }
  }

  // 4. Dependances `quand` des champs (formulaire) et des blocs (marqueurs).
  for (const champ of modele.champs) {
    if (!champ.quand) continue;
    const parent = champ.quand.split("=")[0];
    const par = modele.champs.find((c) => c.id === parent);
    if (!par) add(`Champ ${champ.id} : parent inconnu ${parent}`);
    else if (par.type !== "booleen" && par.type !== "choix") {
      add(`Champ ${champ.id} : parent ni booleen ni choix (${par.id})`);
    }
  }
  for (const id of Object.keys(blocs)) {
    for (const c of conditionsDuMarqueur(blocs[id].meta)) {
      if (!connus.has(c.champ)) add(`Condition de bloc sur un champ inconnu : ${c.champ} (${id})`);
    }
  }

  // 5. Groupes : chaque champ visible une fois, sinon il n'est pas saisissable.
  const vus = new Set<string>();
  for (const g of modele.groupes) {
    for (const c of g.champs) {
      if (!connus.has(c)) add(`Groupe ${g.id} : champ inconnu ${c}`);
      if (vus.has(c)) add(`Champ present dans deux groupes : ${c}`);
      vus.add(c);
    }
  }
  for (const champ of modele.champs) {
    if (!vus.has(champ.id)) add(`Champ hors de tout groupe, donc non saisissable : ${champ.id}`);
  }

  return [...new Set(alertes)];
}
