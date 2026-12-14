import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

const RACINE = path.join(import.meta.dirname, "..");
const INSTANCES = path.join(RACINE, "instances");

describe("les instances du grand site", () => {
  for (const nom of fs.readdirSync(INSTANCES)) {
    it(`${nom} : le contenu passe toutes les règles du build, avec ses textes et son habillage`, async () => {
      vi.resetModules();
      vi.stubEnv("CONTENU", `instances/${nom}`);
      const { chargerContenu } = await import("@/contenu/charger");
      const { instance } = await import("@/lib/instance");
      const c = chargerContenu();
      expect(c.competences.length).toBeGreaterThan(0);
      expect(c.orientation.questions.map((q) => q.id)).toEqual(expect.arrayContaining(["metier", "objectif"]));
      expect(instance().marque).not.toBe("TelcoSkills");
      vi.unstubAllEnvs();
    });
  }
});
