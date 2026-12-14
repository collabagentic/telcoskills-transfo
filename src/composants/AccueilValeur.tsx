"use client";

import Link from "next/link";
import type { Instance } from "@/lib/instance";
import { useTaches } from "@/lib/stockage-taches";
import { PupitreTrajet, SceneTrajet, useTrajet } from "./TrajetCnf";

/**
 * L'accueil s'affiche toujours, même pour qui a déjà commencé : pas de bascule automatique.
 * Le bouton principal ouvre le parcours par tâches (prototype, branche parcours-taches) ; avec des tâches cochées, il le reprend.
 */
export function AccueilValeur({ accueil }: { accueil: Instance["accueil"] }) {
  const taches = useTaches();
  const trajet = useTrajet();
  const dejaRepondu = !!taches && taches.cochees.length > 0;

  return (
    <div className="terre">
      <section className="terre-ouverture" aria-labelledby="titre-accueil">
        <div className="terre-large terre-intro">
          <div className="terre-promesse">
            <h1 id="titre-accueil">
              {accueil.titre[0]}
              <em>{accueil.titre[1]}</em>
            </h1>
            <p>{accueil.chapo}</p>
            <div className="terre-actions">
              <Link className="terre-bouton terre-bouton-fort" href="/parcours">
                {dejaRepondu ? "Reprendre mon parcours" : "Construire mon parcours"} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <small>{dejaRepondu ? "Vos tâches sont gardées dans ce navigateur" : "Cochez vos tâches · Sans compte"}</small>
          </div>
          <div className="terre-illustration">
            <SceneTrajet actif={trajet.actif} avancer={trajet.avancer} jeu={trajet.jeu} />
          </div>
        </div>
      </section>

      <PupitreTrajet actif={trajet.actif} choisir={trajet.choisir} rejouer={trajet.rejouer} />

      <section className="terre-fond">
        <div className="terre-large terre-section">
          <p className="terre-rubrique">Ressources</p>
          <h2>Le travail sur le terrain.</h2>
          <div className="terre-portes">
            <Link href="/projet"><h3>Le projet <span aria-hidden="true">↗</span></h3><p>{accueil.portes.projet}</p></Link>
            <Link href="/outils"><h3>Les outils <span aria-hidden="true">↗</span></h3><p>{accueil.portes.outils}</p></Link>
            <Link href="/competences"><h3>Les compétences <span aria-hidden="true">↗</span></h3><p>{accueil.portes.competences}</p></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
