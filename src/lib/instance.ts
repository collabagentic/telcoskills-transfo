import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { dossierContenu } from "@/contenu/charger";

/**
 * Les textes propres à une instance du grand site (marque, accueil, habillage), lus dans `grand.json` du dossier de contenu.
 * Sans ce fichier : les textes de TelcoSkills Transformation. Serveur uniquement (lecture au build).
 */
const texte = (max: number) => z.string().min(1).max(max);

export const instanceSchema = z
  .object({
    marque: texte(40),
    initiale: texte(2),
    titre: texte(80),
    description: texte(240),
    accueil: z
      .object({
        titre: z.tuple([texte(60), texte(60)]),
        chapo: texte(240),
        portes: z.object({ projet: texte(140), outils: texte(140), competences: texte(140) }).strict(),
      })
      .strict(),
    /** Le chapeau de l'écran des outils dans le parcours par tâches. */
    paysage: texte(200),
    theme: z.enum(["standard", "orange"]),
  })
  .strict();

export type Instance = z.infer<typeof instanceSchema>;

export const INSTANCE_NF: Instance = {
  marque: "TelcoSkills",
  initiale: "T",
  titre: "TelcoSkills · Transformation",
  description:
    "Pour ceux qui construisent les plateformes telco cloud et ceux qui y embarquent leurs fonctions réseau : ce qui reste, ce qui change, ce qu'il faut apprendre. Un chemin sans compte, des fiches sourcées.",
  accueil: {
    titre: ["Qu’apprendre en telco cloud, ", "et dans quel ordre ?"],
    chapo: "Déployer un cluster, automatiser le déploiement, superviser une fonction réseau… Cochez ce que vous voulez faire : TelcoSkills vous construit un parcours concret, une fiche par tâche.",
    portes: {
      projet: "Du cadrage à la mise en service, retrouvez les rôles et les livrables de chaque phase.",
      outils: "Retrouvez les outils open source utilisés pour intégrer, observer ou exploiter une plateforme.",
      competences: "Entrez par un domaine et suivez les liens entre les prérequis et les fiches.",
    },
  },
  paysage: "Du provisionnement au cœur 5G, voici les outils open source d’une plateforme telco cloud. Ceux qui restent allumés sont ceux de votre parcours.",
  theme: "standard",
};

let cache: Instance | null = null;

export function instance(): Instance {
  if (cache) return cache;
  const fichier = path.join(dossierContenu(), "grand.json");
  cache = fs.existsSync(fichier) ? instanceSchema.parse(JSON.parse(fs.readFileSync(fichier, "utf8"))) : INSTANCE_NF;
  return cache;
}
