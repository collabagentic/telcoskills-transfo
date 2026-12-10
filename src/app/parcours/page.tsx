import "./parcours.css";
import type { Metadata } from "next";
import { ParcoursTaches } from "@/composants/ParcoursTaches";
import { donneesTaches } from "@/contenu/publiques";

export const metadata: Metadata = { title: "Mon parcours" };

/** Le parcours par tâches : cocher ce que l'on veut faire le long de la NF journey, puis suivre un parcours dédié. */
export default function PageParcours() {
  return <ParcoursTaches donnees={donneesTaches()} />;
}
