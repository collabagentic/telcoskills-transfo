import { describe, expect, it } from "vitest";
import { donneesPubliques } from "@/contenu/publiques";
import { recombiner } from "@/lib/parcours";
import { premiereAction } from "@/lib/premiere-action";

const VIDE = { maitrisees: [], fiches: {} };

describe("première action après le questionnaire", () => {
  const d = donneesPubliques();
  const reponses = { metier: "integration", kubernetes: "lu", objectif: "integrer" };

  it("vient de la prochaine étape du chemin, sans rien inventer", () => {
    const feuille = recombiner(d.graphe, d.questions, reponses, d.domaines);
    const action = premiereAction(feuille, VIDE, d.graphe, d.fiches);
    expect(action).not.toBeNull();
    const competence = d.graphe.find((c) => c.id === action!.etape.id)!;
    expect(action!.geste).toBe(competence.objectif ?? competence.titre);
    expect(action!.raison).toBe(competence.usage ?? action!.etape.pourquoi);
    if (action!.fiche) expect(action!.lien).toBe(`/fiche/${action!.fiche.id}`);
    else expect(action!.lien).toBe(`/competence/${action!.etape.id}`);
  });

  it("chaque combinaison de réponses donne une action", () => {
    const [metier, kubernetes, objectif] = d.questions.slice(0, 3);
    for (const m of metier.options)
      for (const k of kubernetes.options)
        for (const o of objectif.options) {
          const feuille = recombiner(d.graphe, d.questions, { [metier.id]: m.id, [kubernetes.id]: k.id, [objectif.id]: o.id }, d.domaines);
          expect(premiereAction(feuille, VIDE, d.graphe, d.fiches), `${m.id}/${k.id}/${o.id}`).not.toBeNull();
        }
  });
});
