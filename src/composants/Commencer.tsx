"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DonneesPubliques } from "@/contenu/publiques";
import { repondre, useParcours } from "@/lib/stockage";

const POSEES = 3;

/** Prototype : une question par écran, comme une page de démarche GOV.UK ; la dernière réponse ouvre le cockpit. */
export function Commencer({ donnees }: { donnees: DonneesPubliques }) {
  const questions = donnees.questions.slice(0, POSEES);
  const parcours = useParcours();
  const reponses = useMemo(() => parcours?.reponses ?? {}, [parcours]);
  const [i, setI] = useState(0);
  const titre = useRef<HTMLHeadingElement>(null);
  const aBouge = useRef(false);

  useEffect(() => {
    if (aBouge.current) titre.current?.focus();
  }, [i]);

  const aller = (n: number) => {
    aBouge.current = true;
    setI(n);
  };
  const router = useRouter();
  const choisir = (q: string, o: string) => {
    repondre(q, o);
    // La dernière réponse ouvre directement le cockpit : c'est là que vit le chemin.
    if (i + 1 >= POSEES) router.push("/cockpit");
    else aller(i + 1);
  };

  const q = questions[i];
  return (
    <div className="cq" key={q.id}>
      <div className="cq-haut">
        {i > 0 ? (
          <button type="button" className="cq-retour" onClick={() => aller(i - 1)}>
            ← Retour
          </button>
        ) : (
          <Link href="/" className="cq-retour">
            ← Accueil
          </Link>
        )}
        <p className="cq-pos">
          Question {i + 1} sur {POSEES}
        </p>
      </div>
      <div className="cq-barre" aria-hidden="true">
        <span style={{ width: `${(i / POSEES) * 100}%` }} />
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
