import type { Metadata } from "next";
import { AccueilValeur } from "@/composants/AccueilValeur";
import "./terracotta.css";

export const metadata: Metadata = {
  title: "Qu’apprendre en telco cloud, et dans quel ordre ?",
  description: "Cochez ce que vous voulez faire, de la conception à l’exploitation d’une fonction réseau : TelcoSkills vous construit un parcours concret.",
};

export default function Accueil() {
  return <AccueilValeur />;
}
