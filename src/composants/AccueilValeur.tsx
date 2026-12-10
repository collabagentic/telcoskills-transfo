"use client";

import Link from "next/link";
import { prochaineQuestion } from "@/lib/demarrage";
import { useParcours } from "@/lib/stockage";
import { PupitreTrajet, SceneTrajet, useTrajet } from "./TrajetCnf";

/**
 * L'accueil s'affiche toujours, même pour qui a déjà répondu : pas de bascule automatique.
 * Avec des réponses enregistrées, le bouton principal reprend le chemin là où il en est.
 */
export function AccueilValeur({ questions }: { questions: string[] }) {
  const parcours = useParcours();
  const trajet = useTrajet();
  const dejaRepondu = !!parcours && Object.keys(parcours.reponses).length > 0;
  const complet = dejaRepondu && prochaineQuestion(questions, parcours.reponses) === -1;

  return (
    <div className="terre">
      <section className="terre-ouverture" aria-labelledby="titre-accueil">
        <div className="terre-large terre-intro">
          <div className="terre-promesse">
            <h1 id="titre-accueil">Qu’apprendre en telco cloud, <em>et dans quel ordre ?</em></h1>
            <p>Exploiter une plateforme, y intégrer une fonction réseau… Dites-nous ce que vous voulez savoir faire. TelcoSkills part de votre expérience pour vous indiquer par où commencer et quelles compétences travailler ensuite.</p>
            {dejaRepondu ? (
              <>
                <div className="terre-actions">
                  <Link className="terre-bouton terre-bouton-fort" href={complet ? "/cockpit" : "/commencer"}>
                    {complet ? "Reprendre mon chemin" : "Terminer mes réponses"} <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="terre-lien" href="/commencer">Refaire les trois questions</Link>
                </div>
                <small>Vos réponses sont gardées dans ce navigateur</small>
              </>
            ) : (
              <>
                <div className="terre-actions">
                  <Link className="terre-bouton" href="/commencer">Trouver mon parcours <span aria-hidden="true">→</span></Link>
                  <a className="terre-lien" href="#exemple">Voir un exemple <span aria-hidden="true">↓</span></a>
                </div>
                <small>Trois questions · Sans compte</small>
              </>
            )}
          </div>
          <div className="terre-illustration">
            <SceneTrajet actif={trajet.actif} avancer={trajet.avancer} jeu={trajet.jeu} />
          </div>
        </div>
      </section>

      <PupitreTrajet actif={trajet.actif} choisir={trajet.choisir} rejouer={trajet.rejouer} />

      <section id="exemple" className="terre-large terre-section">
        <p className="terre-rubrique">Exemple en exploitation</p>
        <h2>Un serveur à mettre<br />en maintenance.</h2>
        <p className="terre-chapeau">Cette fois, il héberge des fonctions réseau sur Kubernetes. Comment préparer l’intervention ?</p>
        <ol className="terre-etapes">
          <li><h3>Votre expérience</h3><p>Vous savez planifier une intervention et vérifier que les autres serveurs peuvent reprendre la charge.</p></li>
          <li><h3>Votre objectif</h3><p>Remplacer une carte réseau sur un nœud du cluster et déterminer dans quelles conditions on peut l’arrêter.</p></li>
          <li><h3>Une première fiche</h3><p>Repérer ce qui tourne sur le nœud et comprendre ce qui peut bloquer son évacuation.</p>
            <Link href="/fiche/drain-noeud">Voir comment préparer l’arrêt du serveur →</Link></li>
        </ol>
      </section>

      <section className="terre-fond">
        <div className="terre-large terre-section">
          <p className="terre-rubrique">Ressources</p>
          <h2>Le travail sur le terrain.</h2>
          <div className="terre-portes">
            <Link href="/projet"><h3>Le projet <span aria-hidden="true">↗</span></h3><p>Du cadrage à la mise en service, retrouvez les rôles et les livrables de chaque phase.</p></Link>
            <Link href="/outils"><h3>Les outils <span aria-hidden="true">↗</span></h3><p>Retrouvez les outils open source utilisés pour intégrer, observer ou exploiter une plateforme.</p></Link>
            <Link href="/competences"><h3>Les compétences <span aria-hidden="true">↗</span></h3><p>Entrez par un domaine et suivez les liens entre les prérequis et les fiches.</p></Link>
          </div>
        </div>
      </section>

      <section className="terre-large terre-section terre-edition" aria-labelledby="titre-dossier">
        <div className="terre-couverture" aria-hidden="true"><div className="terre-anneaux" /><b>TelcoSkills</b><span>Livres blancs</span></div>
        <div>
          <p className="terre-rubrique">Projet de livre blanc</p>
          <h2 id="titre-dossier">Changer de fournisseur. Que faut-il vraiment déplacer ?</h2>
          <p className="terre-chapeau">Un angle pour le dossier sur la dépendance fournisseur. Si vous deviez changer de plateforme, quels éléments pourriez-vous reprendre, et lesquels faudrait-il faire qualifier à nouveau ?</p>
          <Link className="terre-lien" href="/fiche/ao-exigences-cnf">Lire la fiche sur les exigences d’appel d’offres →</Link>
        </div>
      </section>
    </div>
  );
}
