"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { basculerFaite, basculerTache, useTaches } from "@/lib/stockage-taches";
import { construireParcours, outilsAllumes, type DonneesTaches } from "@/lib/taches";

/**
 * Le parcours par tâches, en trois écrans : cocher ce que l'on veut faire le long de la NF journey,
 * voir s'allumer les outils qui servent, puis suivre un parcours dédié, une fiche « Comment faire » par tâche.
 */

type Ecran = "choix" | "paysage" | "parcours";

export function ParcoursTaches({ donnees }: { donnees: DonneesTaches }) {
  const etat = useTaches();
  const cochees = useMemo(() => etat?.cochees ?? [], [etat]);
  const faites = useMemo(() => etat?.faites ?? [], [etat]);
  const [choisi, setEcran] = useState<Ecran | null>(null);
  const ecran: Ecran = choisi ?? (cochees.length > 0 ? "parcours" : "choix");
  const titre = useRef<HTMLHeadingElement>(null);
  const aBouge = useRef(false);

  useEffect(() => {
    if (aBouge.current) {
      titre.current?.focus();
      window.scrollTo({ top: 0 });
    }
  }, [ecran]);

  const aller = (e: Ecran) => {
    aBouge.current = true;
    setEcran(e);
  };
  /** Cocher fixe l'écran de choix : sans cela, la première coche faisait basculer sur le parcours. */
  const cocher = (id: string) => {
    setEcran("choix");
    basculerTache(id);
  };

  if (ecran === "paysage") return <Paysage donnees={donnees} cochees={cochees} titre={titre} suite={() => aller("parcours")} />;
  if (ecran === "parcours" && cochees.length > 0)
    return <Parcours donnees={donnees} cochees={cochees} faites={faites} titre={titre} modifier={() => aller("choix")} />;
  return <Choix donnees={donnees} cochees={cochees} titre={titre} cocher={cocher} valider={() => aller("paysage")} />;
}

/* ---------- 1. Que voulez-vous faire ? ---------- */

function Choix({
  donnees,
  cochees,
  titre,
  cocher,
  valider,
}: {
  donnees: DonneesTaches;
  cochees: string[];
  titre: React.RefObject<HTMLHeadingElement | null>;
  cocher: (id: string) => void;
  valider: () => void;
}) {
  return (
    <div className="pt">
      <header className="pt-tete">
        <p className="pt-rubrique">Le trajet d’une fonction réseau</p>
        <h1 ref={titre} tabIndex={-1}>
          Que voulez-vous faire ?
        </h1>
        <p className="pt-chapeau">Cochez vos tâches, de la conception à l’exploitation. Nous vous construisons un parcours dédié : les gestes à faire pour chaque tâche, les outils qui servent, rien de plus.</p>
      </header>

      <ol className="pt-journey">
        {donnees.phases.map((p, i) => {
          const taches = donnees.taches.filter((t) => t.phase === p.id);
          if (taches.length === 0) return null;
          return (
            <li key={p.id} className="pt-phase">
              <h2>
                <span className="pt-num" aria-hidden="true">
                  {i + 1}
                </span>
                {p.titre}
              </h2>
              <ul>
                {taches.map((t) => {
                  const coche = cochees.includes(t.id);
                  return (
                    <li key={t.id}>
                      <label className={`pt-tache${coche ? " pt-tache-cochee" : ""}`}>
                        <input type="checkbox" checked={coche} onChange={() => cocher(t.id)} />
                        <span>{t.titre}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>

      <div className="pt-barre" role="region" aria-label="Votre sélection">
        <p aria-live="polite">{cochees.length === 0 ? "Aucune tâche choisie" : `${cochees.length} tâche${cochees.length > 1 ? "s" : ""} choisie${cochees.length > 1 ? "s" : ""}`}</p>
        <button type="button" className="pt-bouton" disabled={cochees.length === 0} onClick={valider}>
          Construire mon parcours <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

/* ---------- 2. Le paysage des outils ---------- */

const APPARITION = 1400;
const TRI = 1500;

function Paysage({ donnees, cochees, titre, suite }: { donnees: DonneesTaches; cochees: string[]; titre: React.RefObject<HTMLHeadingElement | null>; suite: () => void }) {
  const allumes = useMemo(() => outilsAllumes(donnees, cochees), [donnees, cochees]);
  const [temps, setTemps] = useState<"apparition" | "tri" | "fini">("apparition");

  useEffect(() => {
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = window.setTimeout(() => setTemps("tri"), reduit ? 0 : APPARITION);
    const t2 = window.setTimeout(() => setTemps("fini"), reduit ? 0 : APPARITION + TRI);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  let rang = 0;
  return (
    <div className="pt pt-paysage-page">
      <header className="pt-tete">
        <p className="pt-rubrique">Le paysage des outils</p>
        <h1 ref={titre} tabIndex={-1}>
          {temps === "apparition" ? `${donnees.outils.length} outils dans le paysage.` : `${allumes.size} servent à vos tâches.`}
        </h1>
        <p className="pt-chapeau">Du provisionnement au cœur 5G, voici les outils open source d’une plateforme telco cloud. Ceux qui restent allumés sont ceux de votre parcours.</p>
      </header>

      <div className={`pt-paysage${temps !== "apparition" ? " pt-paysage-tri" : ""}`}>
        {donnees.categories.map((k) => (
          <section key={k.id} className="pt-categorie" aria-label={k.libelle}>
            <h2>{k.libelle}</h2>
            <ul>
              {donnees.outils
                .filter((o) => o.categorie === k.id)
                .map((o) => (
                  <li key={o.id} className={`pt-outil${allumes.has(o.id) ? " pt-outil-allume" : ""}`} style={{ animationDelay: `${rang++ * 22}ms` }}>
                    {o.nom}
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="pt-suite">
        <button type="button" className={temps === "fini" ? "pt-bouton" : "pt-lien-bouton"} onClick={suite}>
          {temps === "fini" ? (
            <>
              Voir mon parcours <span aria-hidden="true">→</span>
            </>
          ) : (
            "Passer"
          )}
        </button>
      </div>
    </div>
  );
}

/* ---------- 3. Le parcours dédié ---------- */

function Parcours({
  donnees,
  cochees,
  faites,
  titre,
  modifier,
}: {
  donnees: DonneesTaches;
  cochees: string[];
  faites: string[];
  titre: React.RefObject<HTMLHeadingElement | null>;
  modifier: () => void;
}) {
  const elements = useMemo(() => construireParcours(donnees, cochees), [donnees, cochees]);
  const phasesActives = new Set(elements.map((e) => e.phase.id));
  const nbFaites = elements.filter((e) => faites.includes(e.tache.id)).length;

  return (
    <div className="pt">
      <header className="pt-tete">
        <p className="pt-rubrique">Votre parcours</p>
        <h1 ref={titre} tabIndex={-1}>
          {elements.length} tâche{elements.length > 1 ? "s" : ""}, dans l’ordre du trajet.
        </h1>
        <p className="pt-chapeau">
          Pour chaque tâche : les gestes à faire, chacun avec sa documentation officielle, et les outils qui servent. {nbFaites > 0 ? `${nbFaites} sur ${elements.length} déjà faite${nbFaites > 1 ? "s" : ""}.` : ""}
        </p>
      </header>

      <ol className="pt-fil" aria-label="Le trajet d’une fonction réseau">
        {donnees.phases.map((p, i) => (
          <li key={p.id} className={phasesActives.has(p.id) ? "pt-fil-actif" : ""}>
            <span className="pt-num">{i + 1}</span>
            <span className="pt-fil-titre">{p.titre}</span>
          </li>
        ))}
      </ol>

      <ol className="pt-liste">
        {elements.map((e) => {
          const faite = faites.includes(e.tache.id);
          return (
            <li key={e.tache.id} className={`pt-carte${faite ? " pt-carte-faite" : ""}`}>
              <p className="pt-carte-phase">{e.phase.titre}</p>
              <h2>{e.tache.titre}</h2>
              <h3 className="pt-gestes-titre">Comment faire</h3>
              <ol className="pt-gestes">
                {e.tache.gestes.map((g) => (
                  <li key={g.texte}>
                    <span>{g.texte}</span>{" "}
                    <a className="pt-source" href={g.source.url} target="_blank" rel="noopener noreferrer">
                      {g.source.nom}
                      <span className="sr-only"> (ouvre un nouvel onglet)</span>
                    </a>
                  </li>
                ))}
              </ol>
              <Link className="pt-comment" href={e.commentFaire.href}>
                <span className="pt-comment-etiquette">Pour comprendre</span>
                <span className="pt-comment-titre">{e.commentFaire.titre}</span>
                {e.commentFaire.temps ? <span className="pt-comment-temps">{e.commentFaire.temps} min</span> : null}
                <span aria-hidden="true">→</span>
              </Link>
              {e.outils.length > 0 ? (
                <p className="pt-outils">
                  <span>Outils</span>
                  {e.outils.map((o) => (
                    <b key={o.id}>{o.nom}</b>
                  ))}
                </p>
              ) : null}
              {e.autresFiches.length > 0 || e.avant.length > 0 ? (
                <details className="pt-plus">
                  <summary>Pour aller plus loin</summary>
                  {e.autresFiches.length > 0 ? (
                    <p>
                      Autres fiches :{" "}
                      {e.autresFiches.map((f, i) => (
                        <span key={f.href}>
                          {i > 0 ? " · " : ""}
                          <Link href={f.href}>{f.titre}</Link>
                        </span>
                      ))}
                    </p>
                  ) : null}
                  {e.avant.length > 0 ? (
                    <p>
                      À savoir avant :{" "}
                      {e.avant.map((f, i) => (
                        <span key={f.href + i}>
                          {i > 0 ? " · " : ""}
                          <Link href={f.href}>{f.titre}</Link>
                        </span>
                      ))}
                    </p>
                  ) : null}
                </details>
              ) : null}
              <label className="pt-faite">
                <input type="checkbox" checked={faite} onChange={() => basculerFaite(e.tache.id)} />
                <span>Fait</span>
              </label>
            </li>
          );
        })}
      </ol>

      <p className="pt-modifier">
        <button type="button" className="pt-lien-bouton" onClick={modifier}>
          ← Modifier mes tâches
        </button>
      </p>
    </div>
  );
}
