"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslations } from "next-intl";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { Tx } from "@/components/edit/Tx";
import { libellesMois } from "@/lib/forms/formats";
import {
  assainir,
  assainirLignes,
  champActif,
  rendreLettre,
  rendreValeur,
  verifierModele,
  versTextePlat,
  type Bloc,
  type Modele,
  type Option,
  type ServiceMds,
  type Valeurs,
} from "@/lib/forms/blocks";

type Props = {
  modele: Modele;
  blocs: Record<string, Bloc>;
  blocsFr: Record<string, Bloc>;
  blocsRu: Record<string, Bloc>;
  services: ServiceMds[];
  locale: string;
  langueModele: string;
};

/** Une version downloadable de la lettre. */
type Version = {
  cle: string;
  blocs: Record<string, Bloc>;
  langue: string;
  libelle: string;
  libelleCourt: string;
};

const CHAMPS_MULTILIGNES = new Set(["PIECES"]);

function aujourdhui(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function libelleOptionUi(opt: Option, locale: string): string {
  return opt.libelles[locale] ?? opt.libelles.fr ?? opt.valeur;
}

export function FormulaireLettre({
  modele,
  blocs,
  blocsFr,
  blocsRu,
  services,
  locale,
  langueModele,
}: Props) {
  const t = useTranslations("forms");

  const [vals, setVals] = useState<Valeurs>(() => ({
    ...(modele.valeurs_initiales ?? {}),
    ANNEE: String(new Date().getFullYear()),
    DATE: aujourdhui(),
  }));
  const [versionComplete, setVersionComplete] = useState(false);
  const [copie, setCopie] = useState(false);
  const [copieLettre, setCopieLettre] = useState(false);

  const ordre = versionComplete ? modele.ordre : modele.ordre_reduit;
  const parId = useMemo(
    () => new Map(modele.champs.map((c) => [c.id, c])),
    [modele.champs]
  );

  const aTraduction = langueModele !== "fr";

  /**
   * Deux versions seulement : celle de la langue de la page et la version
   * francaise, qui est la seule a pouvoir etre deposee. Sur la page francaise,
   * la place de la premiere version est tenue par la version russe.
   */
  const versions = useMemo<Version[]>(() => {
    const page: Version = {
      cle: "page",
      blocs,
      langue: langueModele,
      libelle: t("telechargerPage"),
      libelleCourt: t("versionPage"),
    };
    const fr: Version = {
      cle: "fr",
      blocs: blocsFr,
      langue: "fr",
      libelle: t("telechargerFr"),
      libelleCourt: t("versionFr"),
    };
    const ru: Version = {
      cle: "ru",
      blocs: blocsRu,
      langue: "ru",
      libelle: t("telechargerRu"),
      libelleCourt: t("versionRu"),
    };
    // La version de la page vient toujours en premier : c'est celle que le
    // visiteur lit, et c'est celle que la page francaise affiche d'entree.
    return aTraduction ? [page, fr] : [fr, ru];
  }, [aTraduction, blocs, blocsFr, blocsRu, langueModele, t]);

  const [vue, setVue] = useState(versions[0].cle);

  const version = versions.find((v) => v.cle === vue) ?? versions[0];

  const lettre = useMemo(
    () => rendreLettre(version.blocs, ordre, vals, { champs: modele.champs, langue: version.langue }),
    [version, ordre, vals, modele.champs]
  );

  const lettreFr = useMemo(
    () => rendreLettre(blocsFr, ordre, vals, { champs: modele.champs, langue: "fr" }),
    [blocsFr, ordre, vals, modele.champs]
  );

  const sujetFr = useMemo(() => {
    const modeles = modele.sujet ?? {};
    return rendreValeur(modeles.fr ?? "", vals, { champs: modele.champs, langue: "fr" });
  }, [modele.sujet, modele.champs, vals]);

  const destinataire = String(vals.DEST_EMAIL ?? vals.MDS_EMAIL ?? "");
  const aChampDestinataire = modele.champs.some(
    (c) => (c.id === "DEST_EMAIL" || c.id === "MDS_EMAIL") && champActif(c, vals)
  );
  const emailManquant = aChampDestinataire && !destinataire.trim();

  useEffect(() => {
    const restaurer = () => setVue(versions[0].cle);
    window.addEventListener("afterprint", restaurer);
    return () => window.removeEventListener("afterprint", restaurer);
  }, [versions]);

  function imprimer(cle: string) {
    flushSync(() => setVue(cle));
    window.print();
  }

  const libelle = useCallback(
    (id: string, repli: string) => (t.has(`champs.${id}`) ? t(`champs.${id}`) : repli),
    [t]
  );
  const titreGroupe = useCallback(
    (id: string, repli: string) => (t.has(`groupes.${id}`) ? t(`groupes.${id}`) : repli),
    [t]
  );
  const remarque = useCallback(
    (id: string, repli?: string) =>
      repli && t.has(`remarques.${id}`) ? t(`remarques.${id}`) : repli,
    [t]
  );

  function setValeur(id: string, brut: string) {
    const valeur = CHAMPS_MULTILIGNES.has(id) ? assainirLignes(brut) : assainir(brut);
    setVals((v) => ({ ...v, [id]: valeur }));
  }

  function setBascule(id: string, actif: boolean) {
    setVals((v) => {
      const suivant = { ...v, [id]: actif };
      if (!actif) {
        for (const champ of modele.champs) {
          if (champ.quand && champ.quand.split("=")[0] === id) delete suivant[champ.id];
        }
      }
      return suivant;
    });
  }

  function choisirMds(idMds: string) {
    const service = services.find((s) => s.id === idMds);
    setVals((v) => ({ ...v, MDS_ID: idMds, MDS_EMAIL: service?.email ?? "" }));
  }

  const manquants = useMemo(() => {
    const out: string[] = [];
    for (const champ of modele.champs) {
      if (!champ.requis) continue;
      if (!champActif(champ, vals)) continue;
      const v = vals[champ.id];
      if (!v || (typeof v === "string" && !v.trim())) {
        out.push(libelle(champ.id, champ.libelle_fr));
      }
    }
    return out;
  }, [modele.champs, vals, libelle]);

  async function copierAdresse() {
    if (!destinataire) return;
    try {
      await navigator.clipboard.writeText(destinataire);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      setCopie(false);
    }
  }

  async function copierTexte(source: string) {
    try {
      await navigator.clipboard.writeText(versTextePlat(source));
      setCopieLettre(true);
      setTimeout(() => setCopieLettre(false), 2000);
    } catch {
      setCopieLettre(false);
    }
  }

  function lienMailto(objet: string, corps: string): string {
    const cible = destinataire || "";
    return `mailto:${cible}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
  }

  const alertes = process.env.NODE_ENV === "production" ? [] : verifierModele(modele, blocsFr);

  return (
    <div className="mt-8">
      <div className="grid gap-8 lg:h-[80vh] lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:grid-rows-1">
        <div className="lettre-impression-masquer lg:min-h-0 lg:overflow-y-auto lg:pe-2">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <span className="text-sm font-medium">{t("version")}</span>
            <div className="flex gap-1 text-xs">
              <button
                type="button"
                onClick={() => setVersionComplete(false)}
                className={`rounded-lg px-2.5 py-1 ${
                  !versionComplete
                    ? "bg-sky-600 text-white"
                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {t("versionCourte")}
              </button>
              <button
                type="button"
                onClick={() => setVersionComplete(true)}
                className={`rounded-lg px-2.5 py-1 ${
                  versionComplete
                    ? "bg-sky-600 text-white"
                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {t("versionComplete")}
              </button>
            </div>
          </div>

          {modele.groupes.map((groupe) => {
            const champs = groupe.champs
              .map((id) => parId.get(id))
              .filter((c): c is NonNullable<typeof c> => Boolean(c))
              .filter((c) => champActif(c, vals));
            if (champs.length === 0) return null;

            return (
              <section key={groupe.id} className="mt-5">
                <h2 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                  {titreGroupe(groupe.id, groupe.titre_fr)}
                </h2>

                <div className="mt-2 space-y-2.5">
                  {champs.map((champ) => {
                    if (champ.id === "MDS_ID") {
                      return (
                        <div key={champ.id}>
                          <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {libelle(champ.id, champ.libelle_fr)}
                          </label>
                          <select
                            value={String(vals.MDS_ID ?? "")}
                            onChange={(e) => choisirMds(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900"
                          >
                            <option value="">…</option>
                            {services.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.nom}
                              </option>
                            ))}
                          </select>
                          {remarque(champ.id, champ.remarque) && (
                            <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                              {remarque(champ.id, champ.remarque)}
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (champ.type === "choix") {
                      return (
                        <div key={champ.id}>
                          <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {libelle(champ.id, champ.libelle_fr)}
                          </span>
                          <div className="mt-1 space-y-1">
                            {(champ.options ?? []).map((o) => (
                              <label
                                key={o.valeur}
                                className="flex cursor-pointer items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                              >
                                <input
                                  type="radio"
                                  name={champ.id}
                                  checked={vals[champ.id] === o.valeur}
                                  onChange={() => setValeur(champ.id, o.valeur)}
                                  className="mt-0.5 size-3.5 accent-sky-600"
                                />
                                <span>{libelleOptionUi(o, locale)}</span>
                              </label>
                            ))}
                          </div>
                          {remarque(champ.id, champ.remarque) && (
                            <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                              {remarque(champ.id, champ.remarque)}
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (champ.type === "mois") {
                      return (
                        <div key={champ.id}>
                          <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {libelle(champ.id, champ.libelle_fr)}
                          </label>
                          <select
                            value={String(vals[champ.id] ?? "")}
                            onChange={(e) => setValeur(champ.id, e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900"
                          >
                            <option value="">…</option>
                            {libellesMois(locale).map((nom, i) => (
                              <option key={i + 1} value={String(i + 1)}>
                                {nom}
                              </option>
                            ))}
                          </select>
                          {remarque(champ.id, champ.remarque) && (
                            <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                              {remarque(champ.id, champ.remarque)}
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (champ.type === "select") {
                      return (
                        <div key={champ.id}>
                          <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            {libelle(champ.id, champ.libelle_fr)}
                          </label>
                          <select
                            value={String(vals[champ.id] ?? "")}
                            onChange={(e) => setValeur(champ.id, e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900"
                          >
                            <option value="">…</option>
                            {(champ.options ?? []).map((o) => (
                              <option key={o.valeur} value={o.valeur}>
                                {libelleOptionUi(o, locale)}
                              </option>
                            ))}
                          </select>
                          {remarque(champ.id, champ.remarque) && (
                            <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                              {remarque(champ.id, champ.remarque)}
                            </p>
                          )}
                        </div>
                      );
                    }

                    if (champ.type === "booleen") {
                      return (
                        <label
                          key={champ.id}
                          className="flex cursor-pointer items-start gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                        >
                          <input
                            type="checkbox"
                            checked={vals[champ.id] === true}
                            onChange={(e) => setBascule(champ.id, e.target.checked)}
                            className="mt-0.5 size-3.5 accent-sky-600"
                          />
                          <span>
                            {libelle(champ.id, champ.libelle_fr)}
                            {remarque(champ.id, champ.remarque) && (
                              <span className="block text-[11px] text-zinc-400">
                                {remarque(champ.id, champ.remarque)}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    }

                    const multiligne =
                      champ.multiligne === true || CHAMPS_MULTILIGNES.has(champ.id);

                    return (
                      <div key={champ.id}>
                        <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {libelle(champ.id, champ.libelle_fr)}
                        </label>
                        {multiligne ? (
                          <textarea
                            rows={3}
                            value={String(vals[champ.id] ?? "")}
                            onChange={(e) => setValeur(champ.id, e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900"
                          />
                        ) : (
                          <input
                            type={
                              champ.type === "date"
                                ? "date"
                                : champ.type === "email"
                                  ? "email"
                                  : "text"
                            }
                            value={String(vals[champ.id] ?? "")}
                            onChange={(e) => setValeur(champ.id, e.target.value)}
                            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-zinc-700 dark:bg-zinc-900"
                          />
                        )}
                        {remarque(champ.id, champ.remarque) && (
                          <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
                            {remarque(champ.id, champ.remarque)}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {manquants.length > 0 && (
            <p className="mt-5 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {t("champsManquants")} : {manquants.join(", ")}
            </p>
          )}

          {emailManquant && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {t("emailManquant")}
            </p>
          )}

          <div className="mt-5 space-y-2">
            <a
              href={lienMailto(sujetFr, versTextePlat(lettreFr))}
              className="inline-block rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Tx k="forms.envoyerMailFr">{t("envoyerMailFr")}</Tx>
            </a>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copierTexte(lettreFr)}
                disabled={!lettreFr}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-zinc-700"
              >
                <Tx k="forms.copierLettre">
                  {copieLettre ? t("copieLettre") : t("copierLettre")}
                </Tx>
              </button>
              <button
                type="button"
                onClick={copierAdresse}
                disabled={!destinataire}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-zinc-700"
              >
                <Tx k="forms.copierAdresse">
                  {copie ? t("copie") : t("copierAdresse")}
                </Tx>
              </button>
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
            {t("confidentialite")}
          </p>

          {alertes.length > 0 && (
            <ul className="mt-3 space-y-1 text-[11px] text-amber-700 dark:text-amber-300">
              {alertes.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="lettre-apercu lg:flex lg:min-h-0 lg:flex-col">
          <div className="lettre-impression-masquer mb-2 flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              {t("apercu")}
            </h2>
            <div className="flex gap-1 text-xs">
              {versions.map((v) => (
                <button
                  key={v.cle}
                  type="button"
                  onClick={() => setVue(v.cle)}
                  className={`rounded-lg px-2.5 py-1 ${
                    vue === v.cle
                      ? "bg-sky-600 text-white"
                      : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                  }`}
                >
                  {v.libelleCourt}
                </button>
              ))}
            </div>
          </div>
          <div className="lettre-cadre overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-100 p-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto dark:border-zinc-800 dark:bg-zinc-900">
            <article className="lettre-page">
              {version.langue !== "fr" && (
                <p className="mb-4 hidden border-2 border-amber-600 p-3 text-center text-sm font-bold tracking-wide text-amber-800 uppercase print:block dark:text-amber-100">
                  {t("avertissementTitre")}
                  <span className="mt-1 block text-xs font-medium tracking-normal normal-case">
                    {t("avertissementTexte")}
                  </span>
                </p>
              )}
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {lettre || `*${t("vide")}*`}
              </ReactMarkdown>
              {version.langue !== "fr" && (
                <p className="mt-4 hidden border-2 border-amber-600 p-3 text-center text-sm font-bold tracking-wide text-amber-800 uppercase print:block dark:text-amber-100">
                  {t("avertissementTitre")}
                  <span className="mt-1 block text-xs font-medium tracking-normal normal-case">
                    {t("avertissementTexte")}
                  </span>
                </p>
              )}
            </article>
          </div>
          <p className="lettre-impression-masquer mt-2 text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
            {version.cle === "fr" ? t("canoniqueNote") : t("traductionNote")}
          </p>
        </div>
      </div>

      <div className="lettre-impression-masquer mt-8 rounded-xl border-2 border-sky-300 bg-sky-50/60 p-4 dark:border-sky-800 dark:bg-sky-950/30 sm:p-6">
        <h2 className="text-center text-base font-bold tracking-wide text-sky-900 uppercase dark:text-sky-100">
          {t("telechargementTitre")}
        </h2>
        <p className="mx-auto mt-2 max-w-3xl text-center text-sm text-sky-900/80 dark:text-sky-100/80">
          {t("telechargementNote")}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {versions.map((v) => (
            <button
              key={v.cle}
              type="button"
              onClick={() => imprimer(v.cle)}
              className="rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              {v.libelle}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
