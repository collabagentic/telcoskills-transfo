import type { Metadata } from "next";
import Link from "next/link";
import { Choisir } from "@/composants/Choisir";
import { chargerContenu } from "@/lib/contenu";
import { vuesPhases } from "@/lib/vues";

export const metadata: Metadata = { title: "Choisir mes tâches" };

/** Écran « Choisir » : on coche ce qu'on veut faire, le long de la NF journey. */
export default function PageChoisir() {
  const c = chargerContenu();
  return (
    <>
      <p className="retour">
        <Link href="/">← Accueil</Link>
      </p>
      <section className="hero">
        <p className="surtitre">Étape 1 sur 2</p>
        <h1 className="hero-titre hero-titre-moyen">
          Que voulez-vous <span className="degrade">faire</span> ?
        </h1>
        <p className="hero-chapo">
          Cochez une ou plusieurs tâches, dans n'importe quelle phase, puis cliquez « Voir mes tâches » en bas de l'écran. Vous pourrez revenir
          modifier votre choix.
        </p>
      </section>
      <Choisir phases={vuesPhases(c)} taches={c.taches.map((t) => ({ id: t.id, titre: t.titre, phase: t.phase }))} />
    </>
  );
}
