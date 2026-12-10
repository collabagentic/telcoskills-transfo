import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { donneesTaches } from "@/contenu/publiques";
import { analyserTaches } from "@/lib/stockage-taches";
import { construireParcours, outilsAllumes } from "@/lib/taches";

const d = donneesTaches();
const ordre = d.phases.map((p) => p.id);

describe("parcours par tâches", () => {
  it("chaque phase de la NF journey propose au moins une tâche", () => {
    for (const p of d.phases) expect(d.taches.some((t) => t.phase === p.id), p.id).toBe(true);
  });

  it("chaque tâche a un « Comment faire » qui mène à une fiche ou à une compétence existante", () => {
    const toutes = construireParcours(d, d.taches.map((t) => t.id));
    expect(toutes).toHaveLength(d.taches.length);
    for (const e of toutes) {
      const [, type, id] = e.commentFaire.href.split("/");
      if (type === "fiche") expect(d.fiches[id], e.tache.id).toBeDefined();
      else expect(d.graphe.some((c) => c.id === id), e.tache.id).toBe(true);
    }
  });

  it("chaque tâche a trois à cinq gestes, chacun avec une source en https", () => {
    for (const t of d.taches) {
      expect(t.gestes.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.gestes.length, t.id).toBeLessThanOrEqual(5);
      for (const g of t.gestes) expect(g.source.url, `${t.id} : ${g.texte}`).toMatch(/^https:\/\//);
    }
  });

  it("une fiche choisie à la main passe avant la première fiche des compétences", () => {
    const [e] = construireParcours(d, ["automatiser-deploiement"]);
    expect(e.commentFaire.href).toBe("/fiche/changement-pr");
  });

  it("le parcours suit l'ordre de la NF journey, quel que soit l'ordre des coches", () => {
    const e = construireParcours(d, ["superviser-nf", "deployer-openshift", "exigences-service"]);
    expect(e.map((x) => x.tache.id)).toEqual(["exigences-service", "deployer-openshift", "superviser-nf"]);
    const rangs = e.map((x) => ordre.indexOf(x.phase.id));
    expect([...rangs].sort((a, b) => a - b)).toEqual(rangs);
  });

  it("« À savoir avant » : au plus trois prérequis, jamais une compétence déjà couverte par une tâche cochée", () => {
    const cochees = d.taches.map((t) => t.id);
    const couvertes = new Set(d.taches.flatMap((t) => t.competences));
    for (const e of construireParcours(d, cochees)) {
      expect(e.avant.length).toBeLessThanOrEqual(3);
      for (const a of e.avant) expect(couvertes.has(a.href.split("/")[2])).toBe(false);
    }
  });

  it("le paysage n'allume que des outils liés aux tâches cochées, et rien sans tâche", () => {
    expect(outilsAllumes(d, []).size).toBe(0);
    const allumes = outilsAllumes(d, ["deployer-openshift"]);
    expect(allumes.has("okd")).toBe(true);
    expect(allumes.has("open5gs")).toBe(false);
  });

  it("le stockage refuse un état mal formé", () => {
    expect(analyserTaches(null)).toBeNull();
    expect(analyserTaches("pas du json")).toBeNull();
    expect(analyserTaches(JSON.stringify({ v: 2, cochees: [] }))).toBeNull();
    expect(analyserTaches(JSON.stringify({ v: 1, cochees: ["a", 3], faites: [] }))).toEqual({ v: 1, cochees: ["a"], faites: [] });
  });

  it("l'animation du paysage se passe, et ne joue pas si les animations sont réduites", () => {
    const vue = fs.readFileSync(path.join(process.cwd(), "src/composants/ParcoursTaches.tsx"), "utf8");
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/parcours/parcours.css"), "utf8");
    expect(vue).toContain("prefers-reduced-motion");
    expect(vue).toContain("Passer");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).not.toMatch(/infinite/);
  });
});
