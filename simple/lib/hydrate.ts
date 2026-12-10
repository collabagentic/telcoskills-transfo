"use client";

import { useSyncExternalStore } from "react";

const rien = () => () => {};

/** Vrai une fois sur le client : permet d'attendre la lecture du stockage avant d'afficher un état vide. */
export function useHydrate(): boolean {
  return useSyncExternalStore(
    rien,
    () => true,
    () => false,
  );
}
