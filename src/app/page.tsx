import type { Metadata } from "next";
import { AccueilValeur } from "@/composants/AccueilValeur";
import { instance } from "@/lib/instance";
import "./terracotta.css";

export function generateMetadata(): Metadata {
  const i = instance();
  return { title: { absolute: i.accueil.titre.join("") }, description: i.accueil.chapo };
}

export default function Accueil() {
  return <AccueilValeur accueil={instance().accueil} />;
}
