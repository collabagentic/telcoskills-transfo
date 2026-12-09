import type { Metadata } from "next";
import { AccueilValeur } from "@/composants/AccueilValeur";
import { chargerContenu } from "@/contenu/charger";
import { questionsDepart } from "@/lib/demarrage";
import "./terracotta.css";

export const metadata: Metadata = {
  title: "Qu’apprendre en telco cloud, et dans quel ordre ?",
  description: "Partez de votre métier et de votre objectif pour choisir les compétences à travailler sur les plateformes telco cloud et leurs fonctions réseau.",
};

export default function Accueil() {
  const { orientation } = chargerContenu();
  return <AccueilValeur questions={questionsDepart(orientation.questions).map(q => q.id)} />;
}
