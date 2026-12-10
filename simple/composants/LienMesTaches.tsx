"use client";

import Link from "next/link";
import { useEtat } from "@/lib/stockage";

/** Lien de l'en-tête vers « Mes tâches », avec le nombre de tâches choisies. */
export function LienMesTaches() {
  const n = useEtat()?.cochees.length ?? 0;
  return (
    <Link className="entete-lien" href="/mes-taches">
      Mes tâches
      {n > 0 ? <span className="pastille">{n}</span> : null}
    </Link>
  );
}
