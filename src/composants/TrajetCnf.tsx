"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dessinerTrajet, ETAPES_CNF } from "./trajet-cnf";

const DUREE_ETAPE = 1400;

/**
 * Le plateau animé : il parcourt le trajet une seule fois puis s'arrête (pas d'animation en boucle, WCAG 2.2.2).
 * Rien ne bouge si le visiteur a demandé moins d'animations.
 */
export function SceneTrajet({ actif, avancer, jeu }: { actif: number; avancer: (i: number) => void; jeu: number | null }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const avance = useRef(1);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const redessiner = () => dessinerTrajet(el, actif, avance.current);
    redessiner();
    const observateur = new ResizeObserver(redessiner);
    observateur.observe(el);
    return () => observateur.disconnect();
  }, [actif]);

  useEffect(() => {
    const el = canvas.current;
    if (!el || jeu === null || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cadre = 0;
    let debut = 0;
    const pas = (t: number) => {
      debut ||= t;
      const ecoule = (t - debut) / DUREE_ETAPE;
      const i = Math.min(ETAPES_CNF.length - 1, Math.floor(ecoule));
      avance.current = i === ETAPES_CNF.length - 1 && ecoule >= ETAPES_CNF.length - 1 ? 1 : ecoule - i;
      avancer(i);
      dessinerTrajet(el, i, avance.current);
      if (ecoule < ETAPES_CNF.length - 1) cadre = requestAnimationFrame(pas);
      else avance.current = 1;
    };
    cadre = requestAnimationFrame(pas);
    return () => {
      cancelAnimationFrame(cadre);
      avance.current = 1;
    };
  }, [jeu, avancer]);

  return <canvas ref={canvas} className="trajet-scene" aria-hidden="true" />;
}

/** Les six étapes en clair : qui fait quoi, avec un lien vers le projet. Le texte reste lisible sans l'animation. */
export function PupitreTrajet({ actif, choisir, rejouer }: { actif: number; choisir: (i: number) => void; rejouer: () => void }) {
  const e = ETAPES_CNF[actif];
  return (
    <section className="terre-large terre-section trajet" aria-labelledby="titre-trajet">
      <p className="terre-rubrique">Sur le terrain</p>
      <h2 id="titre-trajet">Le trajet d’une fonction réseau, de l’éditeur à la production.</h2>
      <div className="trajet-pupitre">
        <ol className="trajet-etapes">
          {ETAPES_CNF.map((x, i) => (
            <li key={x.id}>
              <button type="button" aria-pressed={i === actif} onClick={() => choisir(i)}>
                <span aria-hidden="true">{i + 1}</span> {x.titre}
              </button>
            </li>
          ))}
        </ol>
        <div className="trajet-detail" aria-live="polite">
          <p className="trajet-role">{e.role}</p>
          <p>{e.texte}</p>
          <p className="trajet-liens">
            <Link href="/projet">Voir les rôles et les livrables de chaque phase →</Link>
            <button type="button" onClick={rejouer}>
              Rejouer le trajet
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}

/** État partagé entre le plateau (dans l'ouverture) et le pupitre (juste en dessous). */
export function useTrajet() {
  const [actif, setActif] = useState(ETAPES_CNF.length - 1);
  // `jeu` relance l'animation ; null quand le visiteur a pris la main en choisissant une étape.
  const [jeu, setJeu] = useState<number | null>(0);
  return {
    actif,
    avancer: setActif,
    jeu,
    choisir: (i: number) => {
      setJeu(null);
      setActif(i);
    },
    rejouer: () => setJeu((n) => (n ?? 0) + 1),
  };
}
