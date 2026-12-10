"use client";

import Link from "next/link";
import { basculerCochee, toutDecocher, useEtat } from "@/lib/stockage";
import type { VuePhase } from "@/lib/vues";

type TacheChoix = { id: string; titre: string; phase: string };

/** Écran « Choisir » : la NF journey en colonne vertébrale, chaque phase avec ses tâches à cocher. */
export function Choisir({ phases, taches }: { phases: VuePhase[]; taches: TacheChoix[] }) {
  const etat = useEtat();
  const cochees = new Set(etat?.cochees ?? []);
  const choisies = taches.filter((t) => cochees.has(t.id));
  const nb = choisies.length;
  const phasesChoisies = phases.filter((p) => choisies.some((t) => t.phase === p.id));

  return (
    <>
      <ol className="journey">
        {phases.map((p) => {
          const actives = taches.filter((t) => t.phase === p.id && cochees.has(t.id)).length;
          return (
            <li key={p.id} className={`etape${actives ? " etape-active" : ""}`}>
              <span className="etape-num" aria-hidden="true">
                {p.numero}
              </span>
              <fieldset className="etape-corps">
                <legend className="etape-titre">
                  <span className="sr-only">Phase {p.numero} : </span>
                  {p.titre}
                </legend>
                <ul className="tuiles">
                  {taches
                    .filter((t) => t.phase === p.id)
                    .map((t) => (
                      <li key={t.id}>
                        <label className={`tuile${cochees.has(t.id) ? " tuile-cochee" : ""}`}>
                          <input type="checkbox" checked={cochees.has(t.id)} onChange={() => basculerCochee(t.id)} />
                          <span>{t.titre}</span>
                        </label>
                      </li>
                    ))}
                </ul>
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div className={`barre${nb ? " barre-pleine" : ""}`} role="region" aria-label="Votre sélection">
        <p className="barre-texte" aria-live="polite">
          {nb === 0 ? (
            "Cochez une ou plusieurs tâches."
          ) : (
            <>
              <strong>
                {nb} tâche{nb > 1 ? "s" : ""}
              </strong>
              <span className="barre-phases">
                {" "}
                · phase{phasesChoisies.length > 1 ? "s" : ""} {phasesChoisies.map((p) => p.numero).join(", ")}
              </span>
            </>
          )}
        </p>
        <div className="barre-actions">
          {nb > 0 ? (
            <button type="button" className="barre-effacer" onClick={toutDecocher}>
              Tout décocher
            </button>
          ) : null}
          {nb > 0 ? (
            <Link className="bouton" href="/mes-taches">
              Voir mes tâches <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <span className="bouton bouton-inactif" aria-disabled="true">
              Voir mes tâches <span aria-hidden="true">→</span>
            </span>
          )}
        </div>
      </div>
    </>
  );
}
