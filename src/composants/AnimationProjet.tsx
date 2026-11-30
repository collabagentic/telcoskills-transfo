"use client";

import { useEffect, useState } from "react";

export type PhaseAnimee = { id: string; titre: string; objectif: string; livrable: string; roles: string[] };

const DUREE = 3400;

/**
 * Le projet en mouvement : les 9 phases défilent seules, une à une. Pour chacune : qui intervient (les rôles les plus présents)
 * et ce qui en sort (le premier livrable). Survol ou clic : pause. Mouvement réduit : pas de lecture automatique.
 */
export function AnimationProjet({ phases }: { phases: PhaseAnimee[] }) {
  const [i, setI] = useState(0);
  const [lecture, setLecture] = useState(true);
  const [survol, setSurvol] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setLecture(false), 0);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!lecture || survol) return;
    const t = setTimeout(() => setI((x) => (x + 1) % phases.length), DUREE);
    return () => clearTimeout(t);
  }, [i, lecture, survol, phases.length]);

  const p = phases[i];
  const avance = phases.length > 1 ? (i / (phases.length - 1)) * 100 : 0;

  return (
    <section
      className="ap"
      aria-label="Le projet en mouvement"
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocus={() => setSurvol(true)}
      onBlur={() => setSurvol(false)}
    >
      <div className="ap-tete">
        <span className="ap-ou">
          Phase {i + 1} sur {phases.length}
        </span>
        <button type="button" className="ap-lecture" onClick={() => setLecture(!lecture)} aria-pressed={lecture}>
          {lecture ? "❚❚ Pause" : "▶ Lecture"}
        </button>
      </div>

      <div className="ap-piste">
        <span className="ap-rail" aria-hidden="true">
          <span className="ap-rempli" style={{ width: `${avance}%` }} />
        </span>
        <ol className="ap-noeuds">
          {phases.map((ph, k) => (
            <li key={ph.id}>
              <button
                type="button"
                data-etat={k < i ? "passee" : k === i ? "active" : "avenir"}
                onClick={() => {
                  setI(k);
                  setLecture(false);
                }}
                aria-label={`Phase ${k + 1} : ${ph.titre}`}
                aria-current={k === i ? "step" : undefined}
              >
                {k + 1}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="ap-scene" key={p.id} aria-live="polite">
        <h2 className="ap-titre">{p.titre}</h2>
        <p className="ap-objectif">{p.objectif}</p>
        <div className="ap-colonnes">
          <div>
            <p className="ap-sur">Qui intervient</p>
            <ul className="ap-roles">
              {p.roles.map((r, k) => (
                <li key={r} style={{ animationDelay: `${120 + k * 110}ms` }}>
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="ap-sur">Ce qui en sort</p>
            <p className="ap-livrable" style={{ animationDelay: "420ms" }}>
              <span aria-hidden="true">▤</span>
              {p.livrable}
            </p>
          </div>
        </div>
        <a className="ap-lien" href={`#${p.id}`}>
          Le détail de cette phase ↓
        </a>
      </div>
      {lecture && !survol ? <span className="ap-minuteur" key={`m-${i}`} aria-hidden="true" /> : null}
    </section>
  );
}
