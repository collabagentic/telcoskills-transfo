"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CarteTransformation } from "./CarteTransformation";
import { VueArbre, VueMetro } from "./VuesChemin";
import "./lecon/lecon.css";
import { blocsProgramme, competenceFaite, etatsEtapes, prochaineEtape, recombiner, restantPour, type Avancement, type Etape } from "@/lib/parcours";
import { definirObjectif, effacerParcours, useParcours } from "@/lib/stockage";
import type { DonneesPubliques } from "@/contenu/publiques";

const VIDE: Avancement = { maitrisees: [], fiches: {} };
const SANS_REPONSE: Record<string, string> = {};
const NIVEAUX = [
  ["fondamental", "Fondamental"],
  ["intermediaire", "Intermédiaire"],
  ["avance", "Avancé"],
  ["transverse", "Transverse"],
] as const;
const NIVEAU = { fondamental: "Fondamental", intermediaire: "Intermédiaire", avance: "Avancé", transverse: "Transverse" } as const;

/** Où aller pour une étape : sa première fiche de transformation si elle en a une, sinon la page de la compétence. */
function lienEtape(e: Pick<Etape, "id" | "fiches">): string {
  return e.fiches.length > 0 ? `/fiche/${e.fiches[0]}` : `/competence/${e.id}`;
}

/**
 * Le cockpit d'apprentissage : là où l'apprenant atterrit une fois ses choix faits.
 * Reprendre en un geste, voir sa progression par domaine, suivre un objectif, parcourir le programme ou la carte.
 */
export function Cockpit({ donnees }: { donnees: DonneesPubliques }) {
  const parcours = useParcours();
  const reponses = parcours?.reponses ?? SANS_REPONSE;
  const avancement: Avancement = parcours ?? VIDE;
  const [vue, setVue] = useState<"programme" | "carte" | "arbre" | "metro">("programme");
  const [ouverts, setOuverts] = useState<Record<string, boolean>>({});

  const repondu = Object.keys(reponses).length > 0;
  const feuille = useMemo(() => recombiner(donnees.graphe, donnees.questions, reponses, donnees.domaines), [donnees, reponses]);
  const etats = useMemo(() => etatsEtapes(feuille, avancement), [feuille, avancement]);
  const blocs = useMemo(() => blocsProgramme(feuille), [feuille]);

  if (!repondu) {
    return (
      <div className="vide">
        <h1 className="titre-page">Vous n'avez pas encore de chemin.</h1>
        <p>Quelques questions suffisent pour le composer : ce que vous faites aujourd'hui, ce que vous savez déjà, votre objectif.</p>
        <Link className="btn btn-principal" href="/commencer">
          Trouver mon chemin
        </Link>
      </div>
    );
  }

  const suivante = prochaineEtape(feuille, avancement);
  const faites = feuille.etapes.filter((e) => competenceFaite(e, avancement)).length;
  const total = feuille.etapes.length;
  const pourcentage = total ? Math.round((faites / total) * 100) : 0;
  const objectif = parcours?.objectif && feuille.etapes.some((e) => e.id === parcours.objectif) ? parcours.objectif : null;
  const reste = objectif ? restantPour(objectif, feuille, avancement) : [];
  const nom = (d: string) => donnees.domaines[d] ?? d;
  const libelle = (q: string) => donnees.questions.find((x) => x.id === q)?.options.find((o) => o.id === reponses[q])?.libelle ?? null;
  const but = libelle("objectif");
  const metier = libelle("metier");
  const effacer = () => {
    const n = Object.keys(reponses).length;
    const f = Object.values(avancement.fiches).filter((x) => x.lu || x.acquis).length;
    const detail = `${n} réponse${n > 1 ? "s" : ""}${f ? ` et la progression de ${f} fiche${f > 1 ? "s" : ""}` : ""}`;
    if (window.confirm(`Effacer ${detail} de ce navigateur ? Cette action ne peut pas être annulée.`)) effacerParcours();
  };
  const marque = (e: Etape) => (etats[e.id] === "faite" ? "faite" : e.id === suivante?.id ? "courant" : etats[e.id] === "disponible" ? "disponible" : "avenir");
  const LIBELLE = { faite: "acquise", courant: "à reprendre", disponible: "disponible", avenir: "à venir" } as const;
  const niveaux = NIVEAUX.map(([niveau, libelle]) => ({
    niveau,
    libelle,
    chapitres: blocs.map((b) => ({ domaine: b.domaine, etapes: b.etapes.filter((e) => e.niveau === niveau) })).filter((b) => b.etapes.length > 0),
  })).filter((n) => n.chapitres.length > 0);

  return (
    <div className="lc-page">
      <div className="lc-cockpit">
        <header className="lc-cockpit-tete">
          <div>
            <p className="lc-petit-titre">Mon chemin{metier ? ` · ${metier}` : ""}</p>
            <h1 className="lc-titre lc-titre-page">{but ? `Objectif : ${but.charAt(0).toLowerCase()}${but.slice(1)}.` : faites === 0 ? "Votre chemin est prêt." : "Bon retour."}</h1>
            <p className="lc-chapo-bas">
              {suivante ? `${total} étape${total > 1 ? "s" : ""} pour y arriver, ${feuille.acquises.length} déjà acquise${feuille.acquises.length > 1 ? "s" : ""} d'après vos réponses.` : "Toutes les étapes sont faites."}{" "}
              {faites > 0 ? `${faites} faite${faites > 1 ? "s" : ""} sur ${total}.` : null}{" "}
              <Link href="/commencer">Changer d'objectif</Link>
            </p>
          </div>
        </header>

        <div className="lc-barre-fine lc-barre-prog" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={faites} aria-label="Étapes faites">
          <i style={{ width: `${pourcentage}%` }} />
        </div>

        {suivante ? (
          <div className="lc-reprise">
            <div>
              <p className="lc-petit-titre">
                {faites > 0 ? "Reprendre" : "Première étape"} · {nom(suivante.domaine)} · {NIVEAU[suivante.niveau]}
              </p>
              <p className="lc-reprise-titre">{suivante.titre}</p>
              <p className="lc-ou">Pourquoi : {suivante.pourquoi}</p>
              {faites === 0 && suivante.fiches.length > 0 ? <p className="lc-ou">Une fiche : votre pratique, ce qui change, un cas. Environ 10 minutes, sans inscription.</p> : null}
            </div>
            <Link className="btn btn-principal" href={lienEtape(suivante)}>
              {suivante.fiches.length > 0 ? "Lire la fiche" : "Ouvrir la compétence"} →
            </Link>
          </div>
        ) : (
          <div className="lc-reprise">
            <p className="lc-reprise-titre">Tout est fait. Bravo, sans confettis.</p>
          </div>
        )}

        <details className="lc-objectif" open={!!objectif}>
          <summary>Viser une compétence précise (facultatif)</summary>
          <label htmlFor="objectif">Compétence visée</label>
          <select id="objectif" className="selecteur" value={objectif ?? ""} onChange={(e) => definirObjectif(e.target.value || null)}>
            <option value="">Aucune</option>
            {feuille.etapes.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titre}
              </option>
            ))}
          </select>
          <p className="lc-ou">{objectif ? (reste.length === 0 ? "Compétence atteinte." : `${reste.length} étape${reste.length > 1 ? "s" : ""} pour y arriver.`) : "Choisissez une compétence : les étapes qui y mènent s'affichent."}</p>
        </details>

        <div className="lc-bascule no-print" role="group" aria-label="Affichage">
          <button type="button" aria-pressed={vue === "programme"} onClick={() => setVue("programme")}>
            Programme
          </button>
          <button type="button" aria-pressed={vue === "carte"} onClick={() => setVue("carte")}>
            Carte
          </button>
          <button type="button" aria-pressed={vue === "arbre"} onClick={() => setVue("arbre")}>
            Arbre
          </button>
          <button type="button" aria-pressed={vue === "metro"} onClick={() => setVue("metro")}>
            Métro
          </button>
        </div>

        {vue === "carte" ? (
          <CarteTransformation feuille={feuille} etats={etats} objectif={objectif} suivante={suivante?.id ?? null} />
        ) : vue === "arbre" || vue === "metro" ? (
          (() => {
            const props = { blocs, etats, suivante: suivante?.id ?? null, objectif, nom, lien: lienEtape };
            return vue === "arbre" ? <VueArbre {...props} /> : <VueMetro {...props} />;
          })()
        ) : (
          niveaux.map((n) => (
            <section key={n.niveau} className="lc-niveau">
              <h2>{n.libelle}</h2>
              {n.chapitres.map((b) => {
                const f = b.etapes.filter((e) => competenceFaite(e, avancement)).length;
                return (
                  <details key={b.domaine} id={`bloc-${b.domaine}-${n.niveau}`} className="lc-chapitre" open={ouverts[b.domaine + n.niveau] ?? b.etapes.some((e) => e.id === suivante?.id)}>
                    <summary
                      onClick={(ev) => {
                        ev.preventDefault();
                        const cle = b.domaine + n.niveau;
                        const courant = ouverts[cle] ?? b.etapes.some((e) => e.id === suivante?.id);
                        setOuverts((o) => ({ ...o, [cle]: !courant }));
                      }}
                    >
                      <b>{nom(b.domaine)}</b>
                      <span className="lc-compte">
                        {f}/{b.etapes.length}
                      </span>
                    </summary>
                    <ol>
                      {b.etapes.map((e) => (
                        <li key={e.id} data-courante={e.id === suivante?.id ? "oui" : "non"}>
                          <span className={`lc-point lc-point-${marque(e)}`} aria-hidden="true" />
                          <Link href={lienEtape(e)} className="lc-etape">
                            <span>{e.titre}</span>
                            <small>{e.pourquoi}</small>
                          </Link>
                          <span className="lc-etat">
                            {LIBELLE[marque(e)]}
                            {e.fiches.length > 0 ? " · fiche" : ""}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </details>
                );
              })}
            </section>
          ))
        )}

        <p className="lc-outils lc-outils-pied no-print">
          <Link href="/commencer">Modifier mes réponses</Link>
          <button type="button" className="lc-lien-bouton" onClick={() => window.print()}>
            Imprimer
          </button>
          <button type="button" className="lc-lien-bouton lc-danger" onClick={effacer}>
            Tout effacer
          </button>
        </p>
      </div>
    </div>
  );
}
