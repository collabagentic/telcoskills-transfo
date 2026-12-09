/**
 * Dispositions des vues Arbre et Métro du cockpit, reprises de la v4 (telcoskills.com) sur décision de l'auteur
 * le 2026-12-09. Fonctions pures, placement maison (pas de dagre).
 */
import type { Bloc } from "./parcours";

export type Pos = { x: number; y: number };

/** Rang d'une étape = plus long chemin de prérequis parmi `ids` (0 sans prérequis). */
export function rangs(etapes: { id: string; prerequis: string[] }[]): Map<string, number> {
  const parId = new Map(etapes.map((e) => [e.id, e]));
  const rang = new Map<string, number>();
  const calc = (id: string, vus: Set<string>): number => {
    const connu = rang.get(id);
    if (connu !== undefined) return connu;
    if (vus.has(id)) return 0;
    vus.add(id);
    const r = Math.max(-1, ...parId.get(id)!.prerequis.filter((p) => parId.has(p)).map((p) => calc(p, vus))) + 1;
    rang.set(id, r);
    return r;
  };
  for (const e of etapes) calc(e.id, new Set());
  return rang;
}

/* ---------- Arbre : un tronc vertical de domaines, les étapes en branches de part et d'autre ---------- */

export const ARBRE = { noeudL: 240, noeudH: 88, enteteL: 240, enteteH: 52, espaceV: 16, espaceBloc: 64, ecartBranche: 56 } as const;
const X_GAUCHE = -ARBRE.enteteL / 2 - ARBRE.ecartBranche - ARBRE.noeudL;
const X_DROITE = ARBRE.enteteL / 2 + ARBRE.ecartBranche;

export type Cote = "gauche" | "droite";
export type DispositionArbre = { noeuds: Map<string, Pos & { cote: Cote }>; entetes: Map<string, Pos> };

/** Dans un domaine, les étapes sont rangées par rang de prérequis, en alternant gauche et droite. */
export function dispositionArbre(blocs: Bloc[]): DispositionArbre {
  const noeuds: DispositionArbre["noeuds"] = new Map();
  const entetes: DispositionArbre["entetes"] = new Map();
  let y0 = 0;
  for (const b of blocs) {
    const rang = rangs(b.etapes);
    const ordre = b.etapes.map((e, i) => ({ id: e.id, rang: rang.get(e.id)!, i })).sort((a, c) => a.rang - c.rang || a.i - c.i);
    const lignes = Math.max(1, Math.ceil(ordre.length / 2));
    const hauteur = lignes * (ARBRE.noeudH + ARBRE.espaceV) - ARBRE.espaceV;
    ordre.forEach((n, i) => {
      const cote: Cote = i % 2 === 0 ? "gauche" : "droite";
      noeuds.set(n.id, { x: cote === "gauche" ? X_GAUCHE : X_DROITE, y: y0 + Math.floor(i / 2) * (ARBRE.noeudH + ARBRE.espaceV), cote });
    });
    entetes.set(b.domaine, { x: -ARBRE.enteteL / 2, y: y0 + hauteur / 2 - ARBRE.enteteH / 2 });
    y0 += hauteur + ARBRE.espaceBloc;
  }
  return { noeuds, entetes };
}

/* ---------- Métro : une ligne horizontale par domaine, l'abscisse suit le rang dans tout le chemin ---------- */

export const METRO = { pasX: 124, pasY: 124 } as const;

export type Station = Pos & { ligne: number };
export type Metro = {
  stations: Map<string, Station>;
  /** Une ligne par domaine ; `ids` de gauche à droite. */
  lignes: { domaine: string; ids: string[]; y: number }[];
  /** Stations qui ont un prérequis ou un dépendant sur une autre ligne. */
  correspondances: Set<string>;
};

/**
 * Un prérequis est toujours à gauche de ce qui en dépend, quelle que soit la ligne.
 * Les stations d'une même ligne au même rang occupent des colonnes réservées pour ce rang : aucune ne se superpose.
 */
export function calculerMetro(blocs: Bloc[]): Metro {
  const etapes = blocs.flatMap((b) => b.etapes);
  const rang = rangs(etapes);
  const ligneDe = new Map(blocs.flatMap((b, i) => b.etapes.map((e) => [e.id, i] as const)));
  const maxRang = Math.max(0, ...rang.values());

  const groupes = new Map<string, { ligne: number; rang: number; ids: string[] }>();
  for (const e of etapes) {
    const k = `${ligneDe.get(e.id)}:${rang.get(e.id)}`;
    const g = groupes.get(k) ?? { ligne: ligneDe.get(e.id)!, rang: rang.get(e.id)!, ids: [] };
    g.ids.push(e.id);
    groupes.set(k, g);
  }
  const largeur = Array<number>(maxRang + 1).fill(0);
  for (const g of groupes.values()) largeur[g.rang] = Math.max(largeur[g.rang], g.ids.length);
  const debut = largeur.map((_, i) => largeur.slice(0, i).reduce((a, b) => a + b, 0));

  const stations = new Map<string, Station>();
  for (const g of groupes.values()) g.ids.forEach((id, i) => stations.set(id, { x: (debut[g.rang] + i) * METRO.pasX, y: g.ligne * METRO.pasY, ligne: g.ligne }));

  const lignes = blocs.map((b, i) => ({
    domaine: b.domaine,
    y: i * METRO.pasY,
    ids: b.etapes.map((e) => e.id).sort((a, c) => stations.get(a)!.x - stations.get(c)!.x),
  }));

  const correspondances = new Set<string>();
  for (const e of etapes)
    for (const p of e.prerequis)
      if (stations.has(p) && stations.get(p)!.ligne !== stations.get(e.id)!.ligne) {
        correspondances.add(e.id);
        correspondances.add(p);
      }
  return { stations, lignes, correspondances };
}
