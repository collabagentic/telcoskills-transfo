import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chargerContenu } from "@/contenu/charger";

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

  it("les paires avant / après de l'ouverture sont lues dans des fiches existantes", () => {
    const ids = [...accueil.match(/const OUVERTURE = \[([^\]]+)\]/)![1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const fiches = chargerContenu().fiches;
    expect(ids.length).toBeGreaterThanOrEqual(3);
    for (const id of ids) {
      const f = fiches.find((x) => x.id === id);
      expect(f, "la fiche « " + id + " » doit exister").toBeDefined();
      expect(f?.avant && f?.apres, "la fiche « " + id + " » doit avoir un avant et un après").toBeTruthy();
    }
  });

  it("le bouton mène aux questions, et la page garde des portes vers le projet, les outils et les compétences", () => {
    expect(vue).toContain('href="/commencer"');
    for (const href of ['href="/projet"', 'href="/outils"', 'href="/competences"']) expect(vue).toContain(href);
  });

  it("qui a déjà répondu part sur son cockpit, sauf avec « ?voir »", () => {
    expect(accueil).toContain('location.replace("/cockpit")');
    expect(accueil).toContain("voir");
  });

  it("la dernière question ouvre le cockpit", () => {
    const q = fs.readFileSync(path.join(RACINE, "src/composants/Commencer.tsx"), "utf8");
    expect(q).toContain('router.push("/cockpit")');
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
