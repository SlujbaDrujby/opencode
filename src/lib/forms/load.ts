import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  parseBlocs,
  type Bloc,
  type Modele,
  type ServiceMds,
} from "./blocks";

/** Racine des formulaires : un sous-dossier par formulaire, du nom de son id. */
const FORMS_ROOT = "data/forms";

export type ModeleCharge = {
  modele: Modele;
  blocs: Record<string, Bloc>;
  blocsFr: Record<string, Bloc>;
  /** Version russe de la lettre : toujours chargee pour le telechargement. */
  blocsRu: Record<string, Bloc>;
  /** Explication des fondements juridiques, dans la langue du modele. */
  explication: string;
  services: ServiceMds[];
  /** Langue reellement rendue : le modele FR est la repli. */
  langue: string;
};

/**
 * Cache invalide par date de modification : les modeles sont des fichiers du
 * depot, pas une base. Sans cela, une correction du .md ne serait visible
 * qu'apres redemarrage du serveur.
 */
const cacheModeles = new Map<string, { mtime: number; modele: Modele }>();
const cacheBlocs = new Map<string, { mtime: number; blocs: Record<string, Bloc> }>();

/** Ids des formulaires declares sur disque, dans l'ordre alphabétique. */
export function LISTER_FORMULAIRES(): string[] {
  try {
    return readdirSync(FORMS_ROOT, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .filter((nom) => {
        try {
          JSON.parse(readFileSync(join(FORMS_ROOT, nom, "modele.json"), "utf8"));
          return true;
        } catch {
          return false;
        }
      })
      .sort();
  } catch {
    return [];
  }
}

export function dossierFormulaire(id: string): string {
  // Un id ne peut pas contenir de separateur : on refuse la traversee de repertoire.
  if (!/^[A-Za-z0-9-]+$/.test(id)) throw new Error(`id de formulaire invalide : ${id}`);
  return join(FORMS_ROOT, id);
}

export function slugFormulaire(id: string): string {
  return id;
}

function lireJson<T>(dossier: string, nom: string): T {
  return JSON.parse(readFileSync(join(dossier, nom), "utf8")) as T;
}

function lireModele(id: string, dossier: string): Modele {
  const chemin = join(dossier, "modele.json");
  const mtime = statSync(chemin).mtimeMs;
  const entree = cacheModeles.get(id);
  if (entree && entree.mtime === mtime) return entree.modele;
  const modele = lireJson<Modele>(dossier, "modele.json");
  cacheModeles.set(id, { mtime, modele });
  return modele;
}

function lireBlocs(chemin: string): Record<string, Bloc> {
  const mtime = statSync(chemin).mtimeMs;
  const entree = cacheBlocs.get(chemin);
  if (entree && entree.mtime === mtime) return entree.blocs;
  const blocs = parseBlocs(readFileSync(chemin, "utf8"));
  cacheBlocs.set(chemin, { mtime, blocs });
  return blocs;
}

/**
 * Le modele FR est le seul a partir a l'administration : il reste la reference.
 * Les autres langues sont des traductions d'affichage, calees sur sa structure.
 * Rien n'est envoye ni stocke : la fonction lit des fichiers du depot.
 */
export function chargerModele(id = "allocations-mensuelles", locale = "fr"): ModeleCharge {
  const dossier = dossierFormulaire(id);
  const modele = lireModele(id, dossier);

  // Repli sur le FR quand la traduction n'existe pas encore.
  const traduit = join(dossier, `modele.${locale}.md`);
  const chemin = existe(traduit) ? traduit : join(dossier, "modele.fr.md");
  const langue = existe(traduit) ? locale : "fr";

  const blocs = lireBlocs(chemin);
  const blocsFr = lireBlocs(join(dossier, "modele.fr.md"));
  const blocsRu = lireBlocs(join(dossier, "modele.ru.md"));

  // Explication des fondements : meme regle de repli que pour la lettre.
  const explicationTrad = join(dossier, `explication.${locale}.md`);
  const explication = existe(explicationTrad)
    ? readFileSync(explicationTrad, "utf8")
    : readFileSync(join(dossier, "explication.fr.md"), "utf8");

  const contacts = lireJson<{ services: ServiceMds[] }>(dossier, "contacts.json");
  return { modele, blocs, blocsFr, blocsRu, explication, services: contacts.services, langue };
}

function existe(chemin: string): boolean {
  try {
    readFileSync(chemin);
    return true;
  } catch {
    return false;
  }
}
