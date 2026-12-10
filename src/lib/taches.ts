import type { CompetenceGraphe } from "./parcours";

/**
 * Parcours par tâches : la personne coche ce qu'elle veut faire, le long de la NF journey,
 * et reçoit un parcours dédié. Fonctions pures, sans accès au contenu : utilisables côté client.
 */

export type Geste = { texte: string; source: { nom: string; url: string } };
export type TacheLite = { id: string; phase: string; titre: string; competences: string[]; fiche?: string; gestes: Geste[] };
export type PhaseLite = { id: string; titre: string };
export type CategorieLite = { id: string; libelle: string };
export type OutilLite = { id: string; nom: string; categorie: string; competences: string[] };
export type FicheTache = { id: string; titre: string; temps: number };

export type DonneesTaches = {
  phases: PhaseLite[];
  taches: TacheLite[];
  categories: CategorieLite[];
  outils: OutilLite[];
  graphe: Pick<CompetenceGraphe, "id" | "titre" | "prerequis" | "fiches">[];
  fiches: Record<string, FicheTache>;
};

export type Lien = { titre: string; href: string };

export type ElementParcours = {
  tache: TacheLite;
  phase: PhaseLite;
  /** « Pour comprendre » : la fiche choisie, sinon la première fiche qui traite la tâche, sinon la page de la première compétence. */
  commentFaire: Lien & { temps: number | null };
  /** Les autres fiches utiles, au plus deux. */
  autresFiches: Lien[];
  outils: OutilLite[];
  /** Au plus trois prérequis qu'aucune tâche cochée ne couvre déjà. */
  avant: Lien[];
};

const AUTRES_FICHES = 2;
const PREREQUIS = 3;

/** Le lien d'une compétence : sa première fiche s'il y en a une, sinon sa page. */
function lienCompetence(d: DonneesTaches, id: string): Lien {
  const c = d.graphe.find((x) => x.id === id);
  const fiche = c?.fiches[0];
  return fiche && d.fiches[fiche] ? { titre: c!.titre, href: `/fiche/${fiche}` } : { titre: c?.titre ?? id, href: `/competence/${id}` };
}

/** Les tâches cochées, dans l'ordre de la NF journey, avec ce qu'il faut pour les faire. */
export function construireParcours(d: DonneesTaches, cochees: string[]): ElementParcours[] {
  const choisies = new Set(cochees);
  const parId = new Map(d.graphe.map((c) => [c.id, c]));
  const couvertes = new Set(d.taches.filter((t) => choisies.has(t.id)).flatMap((t) => t.competences));
  const elements: ElementParcours[] = [];
  for (const phase of d.phases) {
    for (const tache of d.taches.filter((t) => t.phase === phase.id && choisies.has(t.id))) {
      const fiches = [...new Set([...(tache.fiche ? [tache.fiche] : []), ...tache.competences.flatMap((c) => parId.get(c)?.fiches ?? [])])].filter((f) => d.fiches[f]);
      const premiere = fiches[0];
      const commentFaire = premiere
        ? { titre: d.fiches[premiere].titre, href: `/fiche/${premiere}`, temps: d.fiches[premiere].temps }
        : { ...lienCompetence(d, tache.competences[0]), temps: null };
      const outils = d.outils.filter((o) => o.competences.some((c) => tache.competences.includes(c)));
      const avant = [...new Set(tache.competences.flatMap((c) => parId.get(c)?.prerequis ?? []))]
        .filter((p) => !couvertes.has(p) && parId.has(p))
        .slice(0, PREREQUIS)
        .map((p) => lienCompetence(d, p));
      elements.push({
        tache,
        phase,
        commentFaire,
        autresFiches: fiches.slice(1, 1 + AUTRES_FICHES).map((f) => ({ titre: d.fiches[f].titre, href: `/fiche/${f}` })),
        outils,
        avant,
      });
    }
  }
  return elements;
}

/** Les outils du paysage qui servent aux tâches cochées. */
export function outilsAllumes(d: DonneesTaches, cochees: string[]): Set<string> {
  const competences = new Set(d.taches.filter((t) => cochees.includes(t.id)).flatMap((t) => t.competences));
  return new Set(d.outils.filter((o) => o.competences.some((c) => competences.has(c))).map((o) => o.id));
}
