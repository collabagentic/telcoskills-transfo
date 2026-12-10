"use client";

import Link from "next/link";
import { CarteTache } from "@/composants/CarteTache";
import { useHydrate } from "@/lib/hydrate";
import { basculerFaite, useEtat } from "@/lib/stockage";
import { dansLOrdre, type VueTache } from "@/lib/vues";

/** Case « Fait » d'une tâche. */
export function CaseFait({ id, faite }: { id: string; faite: boolean }) {
  return (
    <label className={`fait${faite ? " fait-oui" : ""}`}>
      <input type="checkbox" checked={faite} onChange={() => basculerFaite(id)} />
      Fait
    </label>
  );
}

/** Écran « Mes tâches » : les tâches cochées, dans l'ordre de la NF journey. */
export function MesTaches({ taches }: { taches: VueTache[] }) {
  const pret = useHydrate();
  const etat = useEtat();
  if (!pret) return <p className="attente">Chargement de vos tâches…</p>;

  const choisies = dansLOrdre(taches, etat?.cochees ?? []);
  const faites = new Set(etat?.faites ?? []);
  const nbFaites = choisies.filter((t) => faites.has(t.id)).length;

  if (choisies.length === 0) {
    return (
      <div className="vide">
        <p>Vous n'avez encore choisi aucune tâche.</p>
        <Link className="bouton" href="/">
          Choisir mes tâches
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="avancement" aria-live="polite">
        Faites : {nbFaites} sur {choisies.length}.{" "}
        <Link href="/">← Modifier mes tâches</Link>
      </p>
      <ol className="liste-taches">
        {choisies.map((t) => (
          <li key={t.id}>
            <CarteTache t={t} lienTitre actions={<CaseFait id={t.id} faite={faites.has(t.id)} />} />
          </li>
        ))}
      </ol>
    </>
  );
}
