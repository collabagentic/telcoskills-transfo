import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chargerContenu, tachesSchema, trouverDossierContenu, verifier, type Contenu } from "@/lib/contenu";

const ICI = import.meta.dirname;

describe("contenu partagé", () => {
  const c = chargerContenu();

  it("trouve le dossier content/ à la racine du dépôt", () => {
    expect(trouverDossierContenu(ICI)).toBe(path.resolve(ICI, "..", "..", "content"));
  });

  it("charge les 9 phases de la NF journey et des tâches dans chacune", () => {
    expect(c.phases.length).toBe(9);
    for (const p of c.phases) expect(c.taches.some((t) => t.phase === p.id), p.id).toBe(true);
  });

  it("le contenu réel ne contient aucune erreur de lien", () => {
    expect(verifier(c)).toEqual([]);
  });
});

describe("le build échoue sur une tâche invalide", () => {
  const brut = JSON.parse(fs.readFileSync(path.join(trouverDossierContenu(ICI), "taches.json"), "utf8"));
  const avec = (modif: (t: Record<string, unknown>) => void) => {
    const copie = structuredClone(brut);
    modif(copie.taches[0]);
    return copie;
  };

  it("refuse une tâche à deux gestes", () => {
    expect(tachesSchema.safeParse(avec((t) => (t.gestes = (t.gestes as unknown[]).slice(0, 2)))).success).toBe(false);
  });

  it("refuse une source qui n'est pas en https", () => {
    const r = tachesSchema.safeParse(avec((t) => ((t.gestes as { source: { url: string } }[])[0].source.url = "http://exemple.org")));
    expect(r.success).toBe(false);
  });

  it("signale une phase, une compétence et une fiche inconnues", () => {
    const c = chargerContenu();
    const t0 = { ...c.taches[0], phase: "inconnue", competences: ["inconnue"], fiche: "inconnue" };
    const faux: Contenu = { ...c, taches: [t0, ...c.taches.slice(1)] };
    const e = verifier(faux).join("\n");
    expect(e).toMatch(/phase inconnue/);
    expect(e).toMatch(/compétence inconnue/);
    expect(e).toMatch(/fiche inconnue/);
  });

  it("signale une tâche en double", () => {
    const c = chargerContenu();
    expect(verifier({ ...c, taches: [...c.taches, c.taches[0]] }).join("\n")).toMatch(/Tâche en double/);
  });
});

describe("design", () => {
  it("les jetons de design sont identiques à ceux du site existant", () => {
    const ici = fs.readFileSync(path.join(ICI, "..", "app", "tokens.css"), "utf8");
    const existant = fs.readFileSync(path.join(ICI, "..", "..", "src", "app", "tokens.css"), "utf8");
    expect(ici).toBe(existant);
  });
});
