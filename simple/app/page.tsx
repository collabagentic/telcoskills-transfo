import { chargerContenu } from "@/lib/contenu";

// Socle : la NF journey et ses tâches, en lecture. La sélection (cases à cocher) arrive à l'étape des écrans.
export default function Accueil() {
  const { phases, taches } = chargerContenu();
  return (
    <>
      <h1 className="titre">Que voulez-vous faire ?</h1>
      <p className="chapo">
        Déployer un cluster, automatiser le déploiement, superviser une fonction réseau… Le long de la NF journey, chaque tâche donne
        ses gestes concrets, chacun avec sa documentation officielle.
      </p>
      <ol className="phases">
        {phases.map((p, i) => (
          <li key={p.id} className="phase">
            <span className="phase-num">Phase {i + 1}</span>
            <h2>{p.titre}</h2>
            <ul>
              {taches
                .filter((t) => t.phase === p.id)
                .map((t) => (
                  <li key={t.id}>{t.titre}</li>
                ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
