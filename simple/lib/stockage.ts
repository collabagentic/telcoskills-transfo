"use client";

import { useSyncExternalStore } from "react";

/**
 * Les choix de la personne, dans son navigateur seulement, sur la clé « ts:taches »
 * (la même que le prototype du site existant : les deux sites sont sur des domaines différents, ils ne la partagent pas).
 * Lu seulement après hydratation : le rendu serveur est l'état vide, sans clignotement.
 */
export const CLE = "ts:taches";
const EVENEMENT = "ts:taches-change";

export type Etat = { v: 1; cochees: string[]; faites: string[] };
export const VIERGE: Etat = { v: 1, cochees: [], faites: [] };

export function analyser(brut: string | null): Etat | null {
  if (!brut) return null;
  try {
    const t = JSON.parse(brut) as Partial<Etat>;
    if (t?.v !== 1 || !Array.isArray(t.cochees) || !Array.isArray(t.faites)) return null;
    return { v: 1, cochees: t.cochees.filter((x) => typeof x === "string"), faites: t.faites.filter((x) => typeof x === "string") };
  } catch {
    return null;
  }
}

let memoire: string | null = null;
let dernierBrut: string | null | undefined;
let dernier: Etat | null = null;

function lireBrut(): string | null {
  try {
    return window.localStorage.getItem(CLE) ?? memoire;
  } catch {
    return memoire;
  }
}

function instantane(): Etat | null {
  const brut = lireBrut();
  if (brut !== dernierBrut) {
    dernierBrut = brut;
    dernier = analyser(brut);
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

/** L'état enregistré, ou null : toujours null au rendu serveur et au premier rendu client. */
export function useEtat(): Etat | null {
  return useSyncExternalStore(abonner, instantane, () => null);
}

function ecrire(t: Etat): void {
  const brut = JSON.stringify(t);
  memoire = brut;
  try {
    window.localStorage.setItem(CLE, brut);
  } catch {
    /* stockage refusé : l'état reste en mémoire pour cet onglet */
  }
  window.dispatchEvent(new Event(EVENEMENT));
}

const courant = (): Etat => analyser(lireBrut()) ?? VIERGE;
export const basculer = (liste: string[], id: string) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]);

export function basculerCochee(id: string): void {
  const t = courant();
  ecrire({ ...t, cochees: basculer(t.cochees, id) });
}

export function basculerFaite(id: string): void {
  const t = courant();
  ecrire({ ...t, faites: basculer(t.faites, id) });
}

export function toutDecocher(): void {
  ecrire({ ...courant(), cochees: [] });
}
