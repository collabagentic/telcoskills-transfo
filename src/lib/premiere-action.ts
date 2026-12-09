import { prochaineEtape, type Avancement, type CompetenceGraphe, type Etape, type Feuille } from "./parcours";

export type FicheResumee = { id: string; titre: string; temps: number };

export type PremiereAction = {
  etape: Etape;
  /** Le geste concret à savoir faire : le premier « ce que vous saurez faire » de la compétence, sinon son titre. */
  geste: string;
  /** Pourquoi ce geste : où il sert dans le projet, sinon la raison de l'étape. */
  raison: string;
  /** La fiche qui y prépare, si la compétence en a une. */
  fiche: FicheResumee | null;
  lien: string;
};

/**
 * La première action à proposer une fois le questionnaire rempli : rien d'inventé,
 * tout vient de la prochaine étape du chemin, de la compétence et de sa fiche.
 */
export function premiereAction(
  feuille: Feuille,
  avancement: Avancement,
  graphe: Pick<CompetenceGraphe, "id" | "objectif" | "usage">[],
  fiches: Record<string, FicheResumee>,
): PremiereAction | null {
  const etape = prochaineEtape(feuille, avancement);
  if (!etape) return null;
  const competence = graphe.find((c) => c.id === etape.id);
  const fiche = etape.fiches.map((id) => fiches[id]).find(Boolean) ?? null;
  return {
    etape,
    geste: competence?.objectif ?? etape.titre,
    raison: competence?.usage ?? etape.pourquoi,
    fiche,
    lien: fiche ? `/fiche/${fiche.id}` : `/competence/${etape.id}`,
  };
}
