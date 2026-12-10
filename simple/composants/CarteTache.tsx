import Link from "next/link";
import type { ReactNode } from "react";
import { lienSignaler, type VueTache } from "@/lib/vues";

type Props = {
  t: VueTache;
  /** Le titre renvoie à la page de la tâche (dans la liste « Mes tâches »). */
  lienTitre?: boolean;
  /** Niveau du titre : h2 dans une liste, h1 sur la page de la tâche. */
  niveau?: "h1" | "h2";
  /** Contrôles propres à l'écran (case « Fait », ajout à mes tâches). */
  actions?: ReactNode;
};

/** Une tâche : ses gestes sourcés d'abord, puis les outils, puis la fiche pour comprendre. Sans état : sert au serveur comme au client. */
export function CarteTache({ t, lienTitre = false, niveau = "h2", actions }: Props) {
  const Titre = niveau;
  return (
    <article className={`carte${niveau === "h1" ? " carte-seule" : ""}`} aria-labelledby={`titre-${t.id}`}>
      <div className="carte-tete">
        <p className="carte-phase">
          Phase {t.phase.numero} · {t.phase.titre}
        </p>
        {actions ? <div className="carte-actions">{actions}</div> : null}
      </div>
      <Titre id={`titre-${t.id}`} className="carte-titre">
        {lienTitre ? <Link href={`/tache/${t.id}`}>{t.titre}</Link> : t.titre}
      </Titre>

      <h3 className="carte-sous-titre">Comment faire</h3>
      <ol className="gestes">
        {t.gestes.map((g) => (
          <li key={g.texte}>
            {g.texte}{" "}
            <a className="source" href={g.source.url} target="_blank" rel="noopener noreferrer">
              {g.source.nom}
              <span className="sr-only"> (ouvre un nouvel onglet)</span>
            </a>
          </li>
        ))}
      </ol>

      {t.outils.length ? (
        <p className="outils">
          <span className="outils-etiquette">Outils</span> {t.outils.join(" · ")}
        </p>
      ) : null}

      <div className="carte-pied">
        {t.comprendre ? (
          <a className="comprendre" href={t.comprendre.url}>
            <span className="comprendre-etiquette">Pour comprendre</span> {t.comprendre.titre}
          </a>
        ) : (
          <span />
        )}
        <a className="signaler" href={lienSignaler(t)} target="_blank" rel="noopener noreferrer">
          Signaler une erreur
          <span className="sr-only"> (ouvre GitHub dans un nouvel onglet)</span>
        </a>
      </div>
    </article>
  );
}
