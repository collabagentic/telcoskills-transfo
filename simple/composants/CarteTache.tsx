import Link from "next/link";
import type { ReactNode } from "react";
import type { Geste } from "@/lib/contenu";
import { lienSignaler, type VueTache } from "@/lib/vues";

/** Les gestes d'une tâche, en étapes numérotées, chacune avec sa source en étiquette. */
export function Gestes({ gestes }: { gestes: Geste[] }) {
  return (
    <ol className="gestes">
      {gestes.map((g, i) => (
        <li key={g.texte} className="geste">
          <span className="geste-num" aria-hidden="true">
            {i + 1}
          </span>
          <div className="geste-corps">
            <p>{g.texte}</p>
            <a className="source" href={g.source.url} target="_blank" rel="noopener noreferrer">
              <span aria-hidden="true">↗ </span>
              {g.source.nom}
              <span className="sr-only"> (ouvre un nouvel onglet)</span>
            </a>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Les outils, à égalité. */
export function Outils({ outils }: { outils: string[] }) {
  if (!outils.length) return null;
  return (
    <div className="outils">
      <h3 className="etiquette">Outils</h3>
      <ul className="puces">
        {outils.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
    </div>
  );
}

/** Le lien « Pour comprendre » vers la fiche du site existant. */
export function Comprendre({ t }: { t: VueTache }) {
  if (!t.comprendre) return null;
  return (
    <a className="comprendre" href={t.comprendre.url}>
      <span className="etiquette">Pour comprendre</span>
      <span className="comprendre-titre">{t.comprendre.titre}</span>
      <span className="comprendre-fleche" aria-hidden="true">
        →
      </span>
    </a>
  );
}

export function Signaler({ t }: { t: VueTache }) {
  return (
    <a className="signaler" href={lienSignaler(t)} target="_blank" rel="noopener noreferrer">
      Signaler une erreur
      <span className="sr-only"> (ouvre GitHub dans un nouvel onglet)</span>
    </a>
  );
}

type Props = {
  t: VueTache;
  /** Contrôles propres à l'écran (case « Fait »). */
  actions?: ReactNode;
  faite?: boolean;
};

/** Une tâche dans la liste « Mes tâches » : titre, gestes, outils, fiche pour comprendre. Sans état. */
export function CarteTache({ t, actions, faite = false }: Props) {
  return (
    <article className={`carte${faite ? " carte-faite" : ""}`} aria-labelledby={`titre-${t.id}`}>
      <div className="carte-tete">
        <h2 id={`titre-${t.id}`} className="carte-titre">
          <Link href={`/tache/${t.id}`}>{t.titre}</Link>
        </h2>
        {actions ? <div className="carte-actions">{actions}</div> : null}
      </div>
      <Gestes gestes={t.gestes} />
      <div className="carte-pied">
        <Outils outils={t.outils} />
        <Comprendre t={t} />
      </div>
      <Signaler t={t} />
    </article>
  );
}
