import type { Metadata } from "next";
import { MesTaches } from "@/composants/MesTaches";
import { chargerContenu } from "@/lib/contenu";
import { vuesTaches } from "@/lib/vues";

export const metadata: Metadata = { title: "Mes tâches" };

/** Écran « Mes tâches » : les tâches cochées, dans l'ordre de la NF journey, avec leurs gestes. */
export default function PageMesTaches() {
  return (
    <>
      <h1 className="titre">Mes tâches</h1>
      <p className="chapo">Dans l'ordre de la NF journey. Cochez « Fait » au fur et à mesure : c'est enregistré dans votre navigateur.</p>
      <MesTaches taches={vuesTaches(chargerContenu())} />
    </>
  );
}
