import "../accueil.css";
import type { Metadata } from "next";
import { Commencer } from "@/composants/Commencer";
import { donneesPubliques } from "@/contenu/publiques";

export const metadata: Metadata = { title: "Trouver mon chemin" };

/** Les trois questions, une par écran ; la dernière réponse ouvre le cockpit. */
export default function PageCommencer() {
  return <Commencer donnees={donneesPubliques()} />;
}
