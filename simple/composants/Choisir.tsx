"use client";

import Link from "next/link";
import { basculerCochee, toutDecocher, useEtat } from "@/lib/stockage";
import type { VuePhase } from "@/lib/vues";

type TacheChoix = { id: string; titre: string; phase: string };

/** Écran « Choisir » : les phases de la NF journey et leurs tâches, à cocher. */
export function Choisir({ phases, taches }: { phases: VuePhase[]; taches: TacheChoix[] }) {
  const etat = useEtat();
  const cochees = new Set(etat?.cochees ?? []);
  const nb = taches.filter((t) => cochees.has(t.id)).length;

  return (
    <>
      <ol className="phases">
        {phases.map((p) => (
          <li key={p.id} className="phase">
            <fieldset>
              <legend>
                <span className="phase-num">Phase {p.numero}</span>
                <span className="phase-titre">{p.titre}</span>
              </legend>
              <ul>
                {taches
                  .filter((t) => t.phase === p.id)
                  .map((t) => (
                    <li key={t.id}>
                      <label className={`choix${cochees.has(t.id) ? " choix-coche" : ""}`}>
                        <input type="checkbox" checked={cochees.has(t.id)} onChange={() => basculerCochee(t.id)} />
                        <span>{t.titre}</span>
                      </label>
                    </li>
                  ))}
              </ul>
            </fieldset>
          </li>
        ))}
      </ol>

      <div className="barre" role="region" aria-label="Votre sélection">
        <p aria-live="polite">
          {nb === 0 ? "Cochez une ou plusieurs tâches." : `${nb} tâche${nb > 1 ? "s" : ""} choisie${nb > 1 ? "s" : ""}.`}
        </p>
        <div className="barre-actions">
          {nb > 0 ? (
            <button type="button" className="bouton-discret" onClick={toutDecocher}>
              Tout décocher
            </button>
          ) : null}
          {nb > 0 ? (
            <Link className="bouton" href="/mes-taches">
              Voir mes tâches →
            </Link>
          ) : (
            <span className="bouton bouton-inactif" aria-disabled="true">
              Voir mes tâches →
            </span>
          )}
        </div>
      </div>
    </>
  );
}
