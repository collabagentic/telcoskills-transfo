"use client";

import { useStockageBloque } from "@/lib/stockage";

/** Message affiché quand le navigateur refuse l'enregistrement local (audit du 2026-11-30, gestion des erreurs). */
export function StockageBloque() {
  const bloque = useStockageBloque();
  if (!bloque) return null;
  return (
    <p className="stockage-bloque" role="status">
      Votre navigateur bloque l&apos;enregistrement local : vos réponses ne seront pas gardées. Autorisez les données de site pour ce site, ou continuez : votre
      chemin s&apos;affiche, mais il sera perdu à la fermeture de l&apos;onglet.
    </p>
  );
}
