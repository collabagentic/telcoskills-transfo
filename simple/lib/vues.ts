// Ce que les écrans affichent, préparé au build. Fonctions pures, sans accès au disque :
// les types servent aussi aux composants client.
import type { Contenu, Geste } from "./contenu";

import { SITE_NF } from "./site";

/** Adresse du site TelcoSkills complet, où vivent les fiches « Pour comprendre » de l'instance NF. */
export const SITE_EXISTANT = SITE_NF.siteComplet as string;

/** Dépôt public où l'on signale une erreur, par défaut. */
export const DEPOT = SITE_NF.depot;

export type VuePhase = { id: string; numero: number; titre: string };

export type VueTache = {
  id: string;
  titre: string;
  phase: VuePhase;
  gestes: Geste[];
  /** Les outils qui servent, nommés à égalité : triés par ordre alphabétique, aucun mis en avant. */
  outils: string[];
  /** La fiche du site existant pour comprendre, ou null si aucune ne traite la tâche. */
  comprendre: { titre: string; url: string } | null;
  /** Lien vers un ticket prérempli, sur le dépôt de l'instance. */
  signaler: string;
};

const alphabetique = (a: string, b: string) => a.localeCompare(b, "fr", { sensitivity: "base" });

/** Les tâches, dans l'ordre de la NF journey (phase après phase, puis l'ordre du contenu). */
export function vuesTaches(c: Contenu): VueTache[] {
  const vues: VueTache[] = [];
  c.phases.forEach((p, i) => {
    const phase: VuePhase = { id: p.id, numero: i + 1, titre: p.titre };
    for (const t of c.taches.filter((x) => x.phase === p.id)) {
      const fiche = t.fiche
        ? c.fiches.find((f) => f.id === t.fiche)
        : t.competences.map((k) => c.fiches.find((f) => f.competences.includes(k))).find(Boolean);
      const outils = [...new Set(c.outils.filter((o) => o.competences.some((k) => t.competences.includes(k))).map((o) => o.nom))].sort(alphabetique);
      vues.push({
        id: t.id,
        titre: t.titre,
        phase,
        gestes: t.gestes,
        outils,
        comprendre: fiche && c.site.siteComplet ? { titre: fiche.titre, url: `${c.site.siteComplet}/fiche/${fiche.id}` } : null,
        signaler: lienSignaler({ id: t.id, titre: t.titre }, c.site.depot),
      });
    }
  });
  return vues;
}

/** Les phases de la NF journey, numérotées. */
export function vuesPhases(c: Contenu): VuePhase[] {
  return c.phases.map((p, i) => ({ id: p.id, numero: i + 1, titre: p.titre }));
}

/** Lien vers une issue GitHub préremplie pour signaler une erreur sur une tâche. Ne contient que le titre de la tâche. */
export function lienSignaler(t: Pick<VueTache, "id" | "titre">, depot = DEPOT): string {
  const titre = `Erreur sur la tâche « ${t.titre} »`;
  const corps = `Tâche : ${t.id}\n\nCe qui est faux ou manque :\n\nSource qui le montre (lien) :\n`;
  return `${depot}/issues/new?title=${encodeURIComponent(titre)}&body=${encodeURIComponent(corps)}`;
}

/** Garde, parmi des identifiants, ceux qui existent, dans l'ordre de la NF journey. */
export function dansLOrdre(toutes: VueTache[], ids: string[]): VueTache[] {
  const choisis = new Set(ids);
  return toutes.filter((t) => choisis.has(t.id));
}
