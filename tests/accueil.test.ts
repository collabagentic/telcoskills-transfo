import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chargerContenu } from "@/contenu/charger";
import { prochaineQuestion, questionsDepart } from "@/lib/demarrage";
import { INSTANCE_NF } from "@/lib/instance";

const RACINE = path.join(import.meta.dirname, "..");

function fichiersSource(dossier: string): string[] {
  const resultat: string[] = [];
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) resultat.push(...fichiersSource(p));
    else if (/\.(ts|tsx)$/.test(e.name)) resultat.push(p);
  }
  return resultat;
}

describe("accueil : la valeur d'abord, un seul bouton vers les questions", () => {
  const accueil = fs.readFileSync(path.join(RACINE, "src/app/page.tsx"), "utf8");
  const vue = fs.readFileSync(path.join(RACINE, "src/composants/AccueilValeur.tsx"), "utf8");

  it("reprend la première question manquante et reconnaît un questionnaire court terminé", () => {
    const ids = questionsDepart(chargerContenu().orientation.questions).map(q => q.id);
    expect(prochaineQuestion(ids, {})).toBe(0);
    expect(prochaineQuestion(ids, { metier: "exploitation" })).toBe(1);
    expect(prochaineQuestion(ids, { objectif: "operer", metier: "exploitation" })).toBe(1);
    expect(prochaineQuestion(ids, Object.fromEntries(ids.map(id => [id, "réponse"])))).toBe(-1);
  });

  it("l'accroche parle d'objectif, sans paire « avant → après » ni animation en boucle (WCAG 2.2.2)", () => {
    const css = fs.readFileSync(path.join(RACINE, "src/app/terracotta.css"), "utf8");
    expect(INSTANCE_NF.accueil.titre.join("")).toContain("Qu’apprendre en telco cloud");
    expect(vue).toContain("accueil.titre");
    expect(vue).not.toContain("av-morph");
    expect(accueil).not.toContain("OUVERTURE");
    expect(css, "aucune animation sans fin sur l'accueil").not.toMatch(/infinite/);
  });

  it("le bouton mène au parcours par tâches, et la page garde des portes vers le projet, les outils et les compétences", () => {
    expect(vue).toContain('href="/parcours"');
    for (const href of ['href="/projet"', 'href="/outils"', 'href="/competences"']) expect(vue).toContain(href);
  });

  it("qui a déjà coché des tâches voit l'accueil, avec un bouton pour reprendre son parcours, sans bascule automatique", () => {
    expect(vue).not.toContain("router.replace(");
    expect(vue).toContain("Reprendre mon parcours");
  });

  it("la dernière question affiche la première action, et le cockpit est à un clic", () => {
    const q = fs.readFileSync(path.join(RACINE, "src/composants/Commencer.tsx"), "utf8");
    expect(q).toContain("premiereAction(");
    expect(q).toContain('href="/cockpit"');
  });

  it("le trajet d'une CNF ne tourne pas en boucle et respecte « moins d'animations »", () => {
    const t = fs.readFileSync(path.join(RACINE, "src/composants/TrajetCnf.tsx"), "utf8");
    expect(t).toContain("prefers-reduced-motion: reduce");
    expect(t).toContain("Rejouer le trajet");
    expect(vue).toContain("<PupitreTrajet");
  });
});

describe("barre de navigation", () => {
  it("elle mène à la feuille de route, aux compétences, au projet et aux outils, et propose une recherche", () => {
    const barre = fs.readFileSync(path.join(RACINE, "src/composants/BarreNavigation.tsx"), "utf8");
    for (const href of ['"/competences"', '"/projet"', '"/outils"', '"/cockpit"', '"/roadmap"']) expect(barre).toContain(href);
    expect(barre).toContain('type="search"');
  });
});

describe("lien du dépôt (C1-C5)", () => {
  it("le défaut de DEPOT est collabagentic/telcoskills-transfo", () => {
    const site = fs.readFileSync(path.join(RACINE, "src/lib/site.ts"), "utf8");
    const ligne = site.split("\n").find((l) => l.includes("export const DEPOT"));
    expect(ligne, "une définition export const DEPOT").toBeDefined();
    expect(ligne, "défaut collabagentic").toContain("collabagentic/telcoskills-transfo");
    expect(ligne, "plus de taoufikbo").not.toContain("taoufikbo");
  });

  it("il n'existe qu'une seule définition de DEPOT dans src/", () => {
    const definitions = fichiersSource(path.join(RACINE, "src")).filter((f) => fs.readFileSync(f, "utf8").includes("const DEPOT"));
    expect(definitions.map((f) => path.relative(RACINE, f).replaceAll("\\", "/"))).toEqual(["src/lib/site.ts"]);
  });
});

describe("audit du 2026-11-30 : corrections majeures", () => {
  it("le cockpit reprend l'objectif choisi aux questions, et la compétence visée devient facultative", () => {
    const c = fs.readFileSync(path.join(RACINE, "src/composants/Cockpit.tsx"), "utf8");
    expect(c).toContain('libelle("objectif")');
    expect(c).toContain("Viser une compétence précise (facultatif)");
    expect(c).not.toContain("Aucun objectif choisi");
    expect(c).not.toContain('"/roadmap"');
  });

  it("le stockage refusé garde le parcours en mémoire et un message le dit", () => {
    const s = fs.readFileSync(path.join(RACINE, "src/lib/stockage.ts"), "utf8");
    expect(s).toContain("export function useStockageBloque");
    expect(s).toContain("memoire = brut");
    const layout = fs.readFileSync(path.join(RACINE, "src/app/layout.tsx"), "utf8");
    expect(layout).toContain("<StockageBloque />");
  });

  it("sur écran étroit, les chapitres du chemin sont repliés avec la colonne (pas de décalage de la fiche)", () => {
    const css = fs.readFileSync(path.join(RACINE, "src/composants/lecon/lecon.css"), "utf8");
    expect(css).toContain('.lc-rail.rc[data-ferme="oui"] ol.rc-blocs');
  });
});
