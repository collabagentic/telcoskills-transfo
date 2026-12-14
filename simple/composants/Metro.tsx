import type { VuePhase, VueTache } from "@/lib/vues";

type Props = {
  phases: VuePhase[];
  /** Les tâches choisies, déjà dans l'ordre de la NF journey. */
  choisies: VueTache[];
  faites: Set<string>;
  /** Le nom du chemin de l'instance (« NF journey »…). */
  chemin: string;
};

/**
 * Plan de ligne : la NF journey en ligne de métro. Chaque phase est une correspondance ;
 * les tâches choisies y sont des stations, faites en vert, la prochaine à faire entourée.
 * Chaque station mène à sa carte plus bas dans la page.
 */
export function Metro({ phases, choisies, faites, chemin }: Props) {
  const prochaine = choisies.find((t) => !faites.has(t.id))?.id;
  return (
    <nav className="metro" aria-label="Plan de ligne de vos tâches">
      <div className="metro-tete">
        <p className="etiquette">Votre ligne, sur la {chemin}</p>
        <p className="metro-legende" aria-hidden="true">
          <span className="legende legende-afaire">À faire</span>
          <span className="legende legende-faite">Faite</span>
        </p>
      </div>
      <ol className="metro-ligne">
        {phases.map((p) => {
          const stations = choisies.filter((t) => t.phase.id === p.id);
          const vide = stations.length === 0;
          const toutFait = !vide && stations.every((t) => faites.has(t.id));
          return (
            <li key={p.id} className={`metro-phase${vide ? " metro-vide" : ""}${toutFait ? " metro-phase-faite" : ""}`}>
              <span className="metro-corresp" aria-hidden="true">
                {p.numero}
              </span>
              <span className={vide ? "sr-only" : "metro-phase-titre"}>
                {vide ? `Phase ${p.numero} : ${p.titre}, aucune tâche` : p.titre}
              </span>
              {vide ? null : (
                <ol className="metro-stations">
                  {stations.map((t) => {
                    const faite = faites.has(t.id);
                    const suivante = t.id === prochaine;
                    return (
                      <li key={t.id}>
                        <a className={`station${faite ? " station-faite" : ""}${suivante ? " station-suivante" : ""}`} href={`#${t.id}`}>
                          <span className="station-point" aria-hidden="true" />
                          <span className="station-nom">
                            {t.titre}
                            {faite ? <span className="sr-only"> (faite)</span> : null}
                            {suivante ? <span className="station-badge">Prochaine</span> : null}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
