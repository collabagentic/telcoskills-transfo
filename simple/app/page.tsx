import { Choisir } from "@/composants/Choisir";
import { chargerContenu } from "@/lib/contenu";
import { vuesPhases } from "@/lib/vues";

/** Écran « Choisir » : on coche ce qu'on veut faire, le long de la NF journey. */
export default function Accueil() {
  const c = chargerContenu();
  return (
    <>
      <h1 className="titre">Que voulez-vous faire ?</h1>
      <p className="chapo">
        Cochez vos tâches, le long de la NF journey. Pour chacune, vous obtenez les gestes concrets, chacun avec sa documentation
        officielle.
      </p>
      <Choisir phases={vuesPhases(c)} taches={c.taches.map((t) => ({ id: t.id, titre: t.titre, phase: t.phase }))} />
    </>
  );
}
