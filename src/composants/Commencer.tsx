"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DonneesPubliques } from "@/contenu/publiques";
import { recombiner } from "@/lib/parcours";
import { premiereAction } from "@/lib/premiere-action";
import { repondre, useParcours } from "@/lib/stockage";

import { prochaineQuestion, questionsDepart } from "@/lib/demarrage";

/**
 * Une question par écran, comme une page de démarche GOV.UK.
 * La dernière réponse affiche la première action concrète, puis le cockpit est à un clic.
 */
export function Commencer({ donnees }: { donnees: DonneesPubliques }) {
  const questions = questionsDepart(donnees.questions);
  const parcours = useParcours();
  const reponses = useMemo(() => parcours?.reponses ?? {}, [parcours]);
  const [choix, setI] = useState<number | null>(null);
  const [fini, setFini] = useState(false);
  const i = choix ?? Math.max(0, prochaineQuestion(questions.map(q => q.id), reponses));
  const titre = useRef<HTMLHeadingElement>(null);
  const aBouge = useRef(false);

  useEffect(() => {
    if (aBouge.current) titre.current?.focus();
  }, [i, fini]);

  const aller = (n: number) => {
    aBouge.current = true;
    setFini(false);
    setI(n);
  };
  const choisir = (q: string, o: string) => {
    repondre(q, o);
    if (i + 1 >= questions.length) {
      aBouge.current = true;
      setFini(true);
    } else aller(i + 1);
  };

  if (fini && parcours) return <PremiereAction donnees={donnees} titre={titre} retour={() => aller(questions.length - 1)} />;

  const q = questions[i];
  return (
    <div className="cq" key={q.id}>
      <div className="cq-haut">
        {i > 0 ? (
          <button type="button" className="cq-retour" onClick={() => aller(i - 1)}>
            ← Retour
          </button>
        ) : (
          <Link href="/?voir" className="cq-retour">
            ← Accueil
          </Link>
        )}
        <p className="cq-pos">
          Question {i + 1} sur {questions.length}
        </p>
      </div>
      <div className="cq-barre" aria-hidden="true">
        <span style={{ width: `${(i / questions.length) * 100}%` }} />
      </div>
      <h1 ref={titre} tabIndex={-1}>
        {q.texte}
      </h1>
      {q.aide ? <p className="cq-aide">{q.aide}</p> : null}
      <div className="cq-options" role="group" aria-label={q.texte}>
        {q.options.map((o) => (
          <button key={o.id} type="button" aria-pressed={reponses[q.id] === o.id} onClick={() => choisir(q.id, o.id)}>
            <b>{o.libelle}</b>
            {o.detail ? <span>{o.detail}</span> : null}
          </button>
        ))}
      </div>
      <p className="cq-note">Sans compte. Vos réponses restent dans votre navigateur.</p>
    </div>
  );
}

/** L'écran qui suit la dernière réponse : un geste concret, pourquoi lui, la fiche qui y prépare ; le chemin complet vient ensuite. */
function PremiereAction({ donnees, titre, retour }: { donnees: DonneesPubliques; titre: React.RefObject<HTMLHeadingElement | null>; retour: () => void }) {
  const parcours = useParcours();
  const reponses = parcours?.reponses ?? {};
  const feuille = recombiner(donnees.graphe, donnees.questions, reponses, donnees.domaines);
  const action = premiereAction(feuille, parcours ?? { maitrisees: [], fiches: {} }, donnees.graphe, donnees.fiches);
  const total = feuille.etapes.length;

  return (
    <div className="cq pa">
      <div className="cq-haut">
        <button type="button" className="cq-retour" onClick={retour}>
          ← Modifier ma réponse
        </button>
        <p className="cq-pos">Votre première action</p>
      </div>
      <div className="cq-barre" aria-hidden="true">
        <span style={{ width: "100%" }} />
      </div>
      {action ? (
        <>
          <p className="pa-sur">Pour commencer</p>
          <h1 ref={titre} tabIndex={-1}>
            {action.geste}
          </h1>
          <p className="cq-aide">Pourquoi celle-ci : {action.raison}.</p>
          <div className="pa-carte">
            <div>
              <p className="pa-sur">{action.fiche ? `Une fiche · environ ${action.fiche.temps} min` : "La compétence"}</p>
              <p className="pa-titre">{action.fiche ? action.fiche.titre : action.etape.titre}</p>
              {action.fiche ? <p className="pa-detail">Votre pratique, ce qui change, puis un cas à raisonner. Sans inscription.</p> : null}
            </div>
            <Link className="btn btn-principal" href={action.lien}>
              {action.fiche ? "Lire la fiche" : "Ouvrir la compétence"} →
            </Link>
          </div>
          <p className="pa-suite">
            <Link href="/cockpit">Voir tout mon chemin ({total} étape{total > 1 ? "s" : ""}) →</Link>
          </p>
        </>
      ) : (
        <>
          <h1 ref={titre} tabIndex={-1}>
            Vous maîtrisez déjà tout ce chemin.
          </h1>
          <p className="pa-suite">
            <Link href="/cockpit">Voir mon chemin →</Link>
          </p>
        </>
      )}
    </div>
  );
}
