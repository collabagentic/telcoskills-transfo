"use client";

import Link from "next/link";
import { CarteTache } from "@/composants/CarteTache";
import { Metro } from "@/composants/Metro";
import { useHydrate } from "@/lib/hydrate";
import { basculerFaite, useEtat } from "@/lib/stockage";
import { dansLOrdre, type VuePhase, type VueTache } from "@/lib/vues";

/** Case « Fait » d'une tâche. */
export function CaseFait({ id, faite }: { id: string; faite: boolean }) {
  return (
    <label className={`fait${faite ? " fait-oui" : ""}`}>
      <input type="checkbox" checked={faite} onChange={() => basculerFaite(id)} />
      {faite ? "Fait" : "À faire"}
    </label>
  );
}

/** Écran « Mes tâches » : les tâches cochées, rangées sur la NF journey. */
export function MesTaches({ taches, toutesPhases, chemin }: { taches: VueTache[]; toutesPhases: VuePhase[]; chemin: string }) {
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
        <Link className="bouton" href="/choisir">
          Choisir mes tâches <span aria-hidden="true">→</span>
        </Link>
      </div>
    );
  }

  const phases = [...new Map(choisies.map((t) => [t.phase.id, t.phase])).values()];
  const part = Math.round((nbFaites / choisies.length) * 100);

  return (
    <>
      <div className="avancement">
        <div className="avancement-texte" aria-live="polite">
          <strong>
            {nbFaites} sur {choisies.length}
          </strong>{" "}
          faite{nbFaites > 1 ? "s" : ""}
          <Link className="avancement-lien" href="/choisir">
            Modifier mes tâches
          </Link>
        </div>
        <div className="jauge" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={part} aria-label="Avancement">
          <span style={{ width: `${part}%` }} />
        </div>
      </div>

      <Metro phases={toutesPhases} choisies={choisies} faites={faites} chemin={chemin} />

      <ol className="journey journey-taches">
        {phases.map((p) => (
          <li key={p.id} className="etape etape-active">
            <span className="etape-num" aria-hidden="true">
              {p.numero}
            </span>
            <section className="etape-corps" aria-label={`Phase ${p.numero} : ${p.titre}`}>
              <p className="etape-titre">{p.titre}</p>
              <ol className="cartes">
                {choisies
                  .filter((t) => t.phase.id === p.id)
                  .map((t) => (
                    <li key={t.id} id={t.id} className="ancre">
                      <CarteTache t={t} faite={faites.has(t.id)} actions={<CaseFait id={t.id} faite={faites.has(t.id)} />} />
                    </li>
                  ))}
              </ol>
            </section>
          </li>
        ))}
      </ol>
    </>
  );
}
