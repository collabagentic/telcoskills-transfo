import { chargerContenu } from "./charger";
import { raisonProjet, usagesProjet } from "./projet";
import { tempsLecture, titreFiche } from "./lecture";
import type { CompetenceGraphe, QuestionLite } from "@/lib/parcours";
import type { DonneesTaches } from "@/lib/taches";

/** Données légères du parcours par tâches : phases de la NF journey, tâches, paysage des outils, fiches. */
export function donneesTaches(): DonneesTaches {
  const c = chargerContenu();
  const fichesDe = new Map<string, string[]>();
  for (const f of c.fiches) for (const id of f.competences) fichesDe.set(id, [...(fichesDe.get(id) ?? []), f.id]);
  return {
    phases: c.projet.phases.map((p) => ({ id: p.id, titre: p.titre })),
    taches: c.taches.taches,
    categories: c.outils.categories.map((k) => ({ id: k.id, libelle: k.libelle })),
    outils: c.outils.outils.map((o) => ({ id: o.id, nom: o.nom, categorie: o.categorie, competences: o.competences })),
    graphe: c.competences.map((x) => ({ id: x.id, titre: x.titre, prerequis: x.prerequis, fiches: fichesDe.get(x.id) ?? [] })),
    fiches: Object.fromEntries(c.fiches.map((f) => [f.id, { id: f.id, titre: titreFiche(f), temps: tempsLecture(f) }])),
  };
}

/** Données légères passées aux composants client (jamais le contenu entier : les textes de fiche restent dans le HTML statique). */
export type FicheLite = {
  id: string;
  genre: "transposition" | "nouveaute";
  reflexe: string | null;
  titre: string;
  temps: number;
  statut: "brouillon" | "relu";
  competences: string[];
};

export type DonneesPubliques = {
  graphe: CompetenceGraphe[];
  questions: QuestionLite[];
  domaines: Record<string, string>;
  fiches: Record<string, FicheLite>;
};

export function donneesPubliques(): DonneesPubliques {
  const c = chargerContenu();
  const fiches: Record<string, FicheLite> = {};
  const fichesDe = new Map<string, string[]>();
  const usages = usagesProjet(c);
  for (const f of c.fiches) {
    fiches[f.id] = { id: f.id, genre: f.genre, reflexe: f.reflexe, titre: titreFiche(f), temps: tempsLecture(f), statut: f.statut, competences: f.competences };
    for (const id of f.competences) fichesDe.set(id, [...(fichesDe.get(id) ?? []), f.id]);
  }
  return {
    graphe: c.competences.map((x) => ({
      id: x.id,
      titre: x.titre,
      domaine: x.domaine,
      niveau: x.niveau,
      prerequis: x.prerequis,
      fiches: fichesDe.get(x.id) ?? [],
      resume: x.resume,
      usage: raisonProjet(usages.get(x.id)?.[0]),
      objectif: x.objectifs?.[0],
    })),
    questions: c.orientation.questions.map((q) => ({ id: q.id, texte: q.texte, aide: q.aide, options: q.options })),
    domaines: Object.fromEntries(c.domaines.map((d) => [d.id, d.nom])),
    fiches,
  };
}
