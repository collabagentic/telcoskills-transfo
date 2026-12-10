import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { donneesPubliques } from "@/contenu/publiques";
import { blocsProgramme, recombiner } from "@/lib/parcours";
import { ARBRE, calculerMetro, dispositionArbre, rangs } from "@/lib/vues";

const d = donneesPubliques();
const feuille = recombiner(d.graphe, d.questions, { metier: "integration", kubernetes: "lu", objectif: "integrer" }, d.domaines);
const blocs = blocsProgramme(feuille);
const etapes = blocs.flatMap((b) => b.etapes);

describe("vues Arbre et Métro du cockpit", () => {
  it("les étapes des vues restent cliquables malgré le « pointer-events: none » de React Flow", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    expect(css).toMatch(/\.carte \.react-flow__node a\[href\]\s*\{\s*pointer-events:\s*auto;/);
  });

  it("rangs : un prérequis a toujours un rang plus petit", () => {
    const r = rangs(etapes);
    for (const e of etapes) for (const p of e.prerequis) if (r.has(p)) expect(r.get(p)!).toBeLessThan(r.get(e.id)!);
  });

  it("arbre : chaque étape a une place, sans chevauchement", () => {
    const { noeuds, entetes } = dispositionArbre(blocs);
    expect(noeuds.size).toBe(etapes.length);
    expect(entetes.size).toBe(blocs.length);
    const vues = new Set([...noeuds.values()].map((p) => `${p.x}:${p.y}`));
    expect(vues.size).toBe(etapes.length);
    for (const p of noeuds.values()) expect(Math.abs(p.x)).toBeGreaterThanOrEqual(ARBRE.enteteL / 2);
  });

  it("métro : une ligne par domaine, un prérequis toujours à gauche, aucune station superposée", () => {
    const m = calculerMetro(blocs);
    expect(m.lignes).toHaveLength(blocs.length);
    const places = new Set([...m.stations.values()].map((s) => `${s.x}:${s.y}`));
    expect(places.size).toBe(etapes.length);
    for (const e of etapes) for (const p of e.prerequis) if (m.stations.has(p)) expect(m.stations.get(p)!.x).toBeLessThan(m.stations.get(e.id)!.x);
  });
});
