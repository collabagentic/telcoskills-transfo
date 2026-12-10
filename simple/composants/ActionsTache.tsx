"use client";

import { CaseFait } from "@/composants/MesTaches";
import { useHydrate } from "@/lib/hydrate";
import { basculerCochee, useEtat } from "@/lib/stockage";

/** Sur la page d'une tâche : l'ajouter à ses tâches, puis la cocher « Fait ». */
export function ActionsTache({ id }: { id: string }) {
  const pret = useHydrate();
  const etat = useEtat();
  if (!pret) return null;
  const choisie = etat?.cochees.includes(id) ?? false;
  return (
    <>
      <button type="button" className="bouton-discret" aria-pressed={choisie} onClick={() => basculerCochee(id)}>
        {choisie ? "Dans mes tâches ✓" : "+ Ajouter à mes tâches"}
      </button>
      {choisie ? <CaseFait id={id} faite={etat?.faites.includes(id) ?? false} /> : null}
    </>
  );
}
