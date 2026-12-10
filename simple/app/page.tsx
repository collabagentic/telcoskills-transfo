import { Choisir } from "@/composants/Choisir";
import { chargerContenu } from "@/lib/contenu";
import { vuesPhases } from "@/lib/vues";

/** Écran « Choisir » : on coche ce qu'on veut faire, le long de la NF journey. */
export default function Accueil() {
  const c = chargerContenu();
  const phases = vuesPhases(c);
  const nbGestes = c.taches.reduce((n, t) => n + t.gestes.length, 0);
  return (
    <>
      <section className="hero">
        <p className="surtitre">
          NF journey · {phases.length} phases · {c.taches.length} tâches · {nbGestes} gestes sourcés
        </p>
        <h1 className="hero-titre">
          Que voulez-vous <span className="degrade">faire</span> ?
        </h1>
        <p className="hero-chapo">
          Cochez vos tâches. Pour chacune, vous obtenez les gestes concrets, dans l'ordre, chacun avec sa documentation officielle.
          Pas de théorie.
        </p>
      </section>
      <Choisir phases={phases} taches={c.taches.map((t) => ({ id: t.id, titre: t.titre, phase: t.phase }))} />
    </>
  );
}
