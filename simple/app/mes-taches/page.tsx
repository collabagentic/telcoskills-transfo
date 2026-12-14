import type { Metadata } from "next";
import { MesTaches } from "@/composants/MesTaches";
import { chargerContenu } from "@/lib/contenu";
import { vuesPhases, vuesTaches } from "@/lib/vues";

export const metadata: Metadata = { title: "Mes tâches" };

/** Écran « Mes tâches » : les tâches cochées, dans l'ordre du chemin de l'instance, avec leurs gestes. */
export default function PageMesTaches() {
  const c = chargerContenu();
  return (
    <>
      <section className="hero">
        <p className="surtitre">Étape 2 sur 2 · votre liste</p>
        <h1 className="hero-titre hero-titre-moyen">
          Mes <span className="degrade">tâches</span>
        </h1>
        <p className="hero-chapo">Dans l'ordre de la {c.site.chemin}. Cochez « Fait » au fur et à mesure : c'est enregistré dans votre navigateur.</p>
      </section>
      <MesTaches taches={vuesTaches(c)} toutesPhases={vuesPhases(c)} chemin={c.site.chemin} />
    </>
  );
}
