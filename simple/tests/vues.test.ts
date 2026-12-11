import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chargerContenu } from "@/lib/contenu";
import { analyser, basculer } from "@/lib/stockage";
import { dansLOrdre, lienSignaler, SITE_EXISTANT, vuesTaches } from "@/lib/vues";

const c = chargerContenu();
const vues = vuesTaches(c);
const ICI = import.meta.dirname;

describe("les tâches à l'écran", () => {
  it("suivent l'ordre de la NF journey", () => {
    const numeros = vues.map((t) => t.phase.numero);
    expect(numeros).toEqual([...numeros].sort((a, b) => a - b));
    expect(vues.length).toBe(c.taches.length);
  });

  it("gardent l'ordre de la NF journey quel que soit l'ordre des cases cochées", () => {
    const ids = ["superviser-nf", "deployer-openshift", "exigences-service"];
    expect(dansLOrdre(vues, ids).map((t) => t.id)).toEqual(["exigences-service", "deployer-openshift", "superviser-nf"]);
    expect(dansLOrdre(vues, ["inexistante"])).toEqual([]);
  });

  it("nomment les outils à égalité, par ordre alphabétique", () => {
    for (const t of vues) expect(t.outils, t.id).toEqual([...t.outils].sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" })));
  });

  it("ne poussent aucun produit dans le choix de la distribution", () => {
    const t = vues.find((x) => x.id === "choisir-distribution")!;
    const tout = [t.titre, ...t.gestes.map((g) => g.texte), ...t.outils, t.comprendre?.titre ?? ""].join(" ");
    expect(tout).not.toMatch(/sylva|openshift|cluster api|rancher|tanzu/i);
    expect(t.gestes[0].texte).toMatch(/éditeur/);
  });

  it("n'affichent une distribution que sur la tâche qui la nomme", () => {
    for (const t of vues) {
      if (/openshift/i.test(t.titre)) continue;
      expect(t.outils.join(" "), t.id).not.toMatch(/openshift|okd|sylva|rancher|tanzu/i);
      expect(t.gestes.map((g) => g.texte).join(" "), t.id).not.toMatch(/openshift|okd|sylva|rancher|tanzu/i);
    }
  });

  it("citent des sources lisibles, jamais un simple répertoire de fichiers 3GPP", () => {
    for (const t of vues) for (const g of t.gestes) expect(g.source.url, `${t.id} : ${g.texte}`).not.toMatch(/3gpp\.org\/ftp/);
  });

  it("renvoient la fiche choisie à la main vers le site existant", () => {
    expect(vues.find((x) => x.id === "automatiser-deploiement")!.comprendre?.url).toBe(`${SITE_EXISTANT}/fiche/changement-pr`);
  });

  it("ont toutes une fiche « Pour comprendre » qui existe", () => {
    const fiches = new Set(c.fiches.map((f) => f.id));
    for (const t of vues) {
      if (!t.comprendre) continue;
      expect(fiches.has(t.comprendre.url.split("/fiche/")[1]), t.id).toBe(true);
    }
  });

  it("proposent un lien de signalement qui ne contient que la tâche", () => {
    const l = lienSignaler(vues[0]);
    expect(l).toMatch(/^https:\/\/github\.com\/collabagentic\/telcoskills-transfo\/issues\/new\?/);
    expect(decodeURIComponent(l)).toContain(vues[0].titre);
  });
});

describe("le stockage local", () => {
  it("rejette un état illisible ou d'une autre version", () => {
    expect(analyser(null)).toBeNull();
    expect(analyser("{pas du json")).toBeNull();
    expect(analyser(JSON.stringify({ v: 2, cochees: [], faites: [] }))).toBeNull();
  });

  it("ne garde que les identifiants texte", () => {
    expect(analyser(JSON.stringify({ v: 1, cochees: ["a", 3], faites: [null, "b"] }))).toEqual({ v: 1, cochees: ["a"], faites: ["b"] });
  });

  it("coche puis décoche", () => {
    expect(basculer(["a"], "b")).toEqual(["a", "b"]);
    expect(basculer(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("le vocabulaire à l'écran", () => {
  it("n'emploie ni « parcours », ni « roadmap », ni « landscape »", () => {
    const fichiers = ["app/page.tsx", "app/mes-taches/page.tsx", "app/tache/[id]/page.tsx", "composants/Choisir.tsx", "composants/MesTaches.tsx", "composants/Metro.tsx", "app/choisir/page.tsx","composants/CarteTache.tsx", "composants/ActionsTache.tsx"];
    for (const f of fichiers) {
      const texte = fs.readFileSync(path.join(ICI, "..", f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      expect(texte, f).not.toMatch(/parcours|roadmap|landscape/i);
    }
  });
});
