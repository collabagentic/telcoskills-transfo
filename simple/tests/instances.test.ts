import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chargerContenu, trouverDossierContenu } from "@/lib/contenu";
import { vuesTaches } from "@/lib/vues";

const ICI = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const RACINE = path.resolve(ICI, "..", "..");
const INSTANCES = path.join(RACINE, "instances");

describe("les instances", () => {
  it("trouvent leur dossier par la variable CONTENU, relative au dépôt", () => {
    expect(trouverDossierContenu(path.join(RACINE, "simple"), "instances/briques")).toBe(path.join(INSTANCES, "briques"));
  });

  for (const nom of fs.readdirSync(INSTANCES)) {
    describe(nom, () => {
      const c = chargerContenu(path.join(INSTANCES, nom));
      const vues = vuesTaches(c);

      it("a un contenu valide et un site.json", () => {
        expect(c.taches.length).toBeGreaterThan(0);
        expect(c.site.marque.join("")).not.toBe("TelcoSkills");
      });

      it("ne contient rien d'interne : aucune adresse hors https publique, aucun nom de zone ou de serveur", () => {
        const brut = ["taches.json", "site.json", "outils.json", "grand.json", "projet.json", "orientation.json", "contexte.json", "competences/briques.json"].map((f) => fs.readFileSync(path.join(INSTANCES, nom, f), "utf8")).join("\n").replace(/"theme": "orange"/g, "");
        expect(brut).not.toMatch(/http:\/\/|\.intra|\.local\b(?!\.)|orange|idrac[0-9a-z]|zone (bleue?|verte|corail|rouge)/i);
      });

      it("signale les erreurs sur le dépôt de l'instance", () => {
        for (const t of vues) expect(t.signaler.startsWith(`${c.site.depot}/issues/new`)).toBe(true);
      });
    });
  }
});
