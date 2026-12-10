"use client";

import { useSyncExternalStore } from "react";

/**
 * Stockage local du parcours par tâches, sur sa propre clé « ts:taches » : il ne touche pas au parcours par questions.
 * Lu seulement après hydratation (le rendu serveur est l'état vide), comme `stockage.ts`.
 */
export const CLE_TACHES = "ts:taches";
const EVENEMENT = "ts:taches-change";

export type EtatTaches = { v: 1; cochees: string[]; faites: string[] };

const VIERGE: EtatTaches = { v: 1, cochees: [], faites: [] };

export function analyserTaches(brut: string | null): EtatTaches | null {
  if (!brut) return null;
  try {
    const t = JSON.parse(brut) as Partial<EtatTaches>;
    if (t?.v !== 1 || !Array.isArray(t.cochees) || !Array.isArray(t.faites)) return null;
    return { v: 1, cochees: t.cochees.filter((x) => typeof x === "string"), faites: t.faites.filter((x) => typeof x === "string") };
  } catch {
    return null;
  }
}

let memoire: string | null = null;
let dernierBrut: string | null | undefined;
let dernier: EtatTaches | null = null;

function lireBrut(): string | null {
  try {
    return window.localStorage.getItem(CLE_TACHES) ?? memoire;
  } catch {
    return memoire;
  }
}

function instantane(): EtatTaches | null {
  const brut = lireBrut();
  if (brut !== dernierBrut) {
    dernierBrut = brut;
    dernier = analyserTaches(brut);
  }
  return dernier;
}

function abonner(rappel: () => void): () => void {
  window.addEventListener("storage", rappel);
  window.addEventListener(EVENEMENT, rappel);
  return () => {
    window.removeEventListener("storage", rappel);
    window.removeEventListener(EVENEMENT, rappel);
  };
}

/** L'état enregistré, ou null (toujours null au rendu serveur et au premier rendu client). */
export function useTaches(): EtatTaches | null {
  return useSyncExternalStore(abonner, instantane, () => null);
}

function ecrire(t: EtatTaches): void {
  const brut = JSON.stringify(t);
  memoire = brut;
  try {
    window.localStorage.setItem(CLE_TACHES, brut);
  } catch {
    /* stockage refusé : l'état reste en mémoire pour cet onglet */
  }
  window.dispatchEvent(new Event(EVENEMENT));
}

const courant = (): EtatTaches => analyserTaches(lireBrut()) ?? VIERGE;
const basculer = (liste: string[], id: string) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]);

export function basculerTache(id: string): void {
  const t = courant();
  ecrire({ ...t, cochees: basculer(t.cochees, id) });
}

export function basculerFaite(id: string): void {
  const t = courant();
  ecrire({ ...t, faites: basculer(t.faites, id) });
}
