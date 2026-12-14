// Chargement et validation du contenu partagé (../content), au build uniquement.
// Ne jamais importer ce fichier dans un composant client : il lit le disque.
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { SITE_NF, siteSchema, type Site } from "./site";

const identifiant = z.string().regex(/^[a-z0-9-]+$/);
const texte = (max: number) => z.string().trim().min(1).max(max);

const gesteSchema = z
  .object({
    texte: texte(160),
    source: z.object({ nom: texte(120), url: z.string().regex(/^https:\/\//, "la source doit être en https") }).strict(),
  })
  .strict();

const tacheSchema = z
  .object({
    id: identifiant,
    phase: identifiant,
    titre: texte(80),
    competences: z.array(identifiant).min(1),
    fiche: identifiant.optional(),
    gestes: z.array(gesteSchema).min(3).max(5),
  })
  .strict();

export const tachesSchema = z.object({ statut: z.enum(["brouillon", "relu"]), source: texte(400), taches: z.array(tacheSchema).min(1) }).strict();

const projetSchema = z.object({ phases: z.array(z.object({ id: identifiant, titre: texte(120) }).passthrough()).min(1) }).passthrough();
const outilsSchema = z
  .object({
    categories: z.array(z.object({ id: identifiant, libelle: texte(80) }).passthrough()),
    outils: z.array(z.object({ id: identifiant, nom: texte(80), categorie: identifiant, competences: z.array(identifiant).optional() }).passthrough()),
  })
  .passthrough();
const ficheSchema = z
  .object({ id: identifiant, genre: z.string(), titre: z.string().nullish(), avant: z.string().nullish(), apres: z.string(), competences: z.array(identifiant).optional() })
  .passthrough();

export type Geste = z.infer<typeof gesteSchema>;
export type Tache = z.infer<typeof tacheSchema>;
export type Phase = { id: string; titre: string };
export type Outil = { id: string; nom: string; categorie: string; competences: string[] };
export type FicheLite = { id: string; titre: string; competences: string[] };

export type Contenu = {
  site: Site;
  statut: "brouillon" | "relu";
  phases: Phase[];
  taches: Tache[];
  outils: Outil[];
  categories: { id: string; libelle: string }[];
  fiches: FicheLite[];
  competences: string[];
};

/** Titre affiché d'une fiche, même règle que le site existant. */
function titreFiche(f: z.infer<typeof ficheSchema>): string {
  if (f.titre) return f.titre;
  if (f.genre !== "transposition" || !f.avant) return `${f.apres}.`;
  const possessif = /^\S+[sx](\s|$)/.test(f.avant) ? "Vos" : "Votre";
  return `${possessif} ${f.avant}, version ${f.apres}.`;
}

/**
 * Le dossier de contenu de l'instance. La variable CONTENU le désigne (chemin relatif au dépôt ou absolu) ;
 * sans elle, on cherche content/ en remontant depuis le dossier courant (simple/ en local comme sur Vercel).
 */
export function trouverDossierContenu(depart = process.cwd(), choisi = process.env.CONTENU): string {
  if (choisi) {
    const candidats = [path.resolve(depart, choisi), path.resolve(depart, "..", choisi)];
    const trouve = candidats.find((c) => fs.existsSync(path.join(c, "taches.json")));
    if (!trouve) throw new Error(`CONTENU=${choisi} : aucun taches.json dans ${candidats.join(" ni ")}`);
    return trouve;
  }
  let d = depart;
  for (;;) {
    const c = path.join(d, "content");
    if (fs.existsSync(path.join(c, "taches.json"))) return c;
    const parent = path.dirname(d);
    if (parent === d) throw new Error(`Dossier content/ introuvable au-dessus de ${depart}`);
    d = parent;
  }
}

/** Lit un JSON, en tolérant l'indicateur d'ordre des octets qu'ajoutent certains éditeurs Windows. */
const lire = (fichier: string): unknown => JSON.parse(fs.readFileSync(fichier, "utf8").replace(/^﻿/, ""));

/** Vérifie les liens entre tâches, phases, compétences et fiches. Renvoie la liste des erreurs, vide si tout va bien. */
export function verifier(c: Contenu): string[] {
  const erreurs: string[] = [];
  const phases = new Set(c.phases.map((p) => p.id));
  const competences = new Set(c.competences);
  const fiches = new Set(c.fiches.map((f) => f.id));
  const vus = new Set<string>();
  for (const t of c.taches) {
    if (vus.has(t.id)) erreurs.push(`Tâche en double : ${t.id}`);
    vus.add(t.id);
    if (!phases.has(t.phase)) erreurs.push(`${t.id} : phase inconnue « ${t.phase} »`);
    for (const k of t.competences) if (!competences.has(k)) erreurs.push(`${t.id} : compétence inconnue « ${k} »`);
    if (t.fiche && !fiches.has(t.fiche)) erreurs.push(`${t.id} : fiche inconnue « ${t.fiche} »`);
  }
  for (const p of c.phases) if (!c.taches.some((t) => t.phase === p.id)) erreurs.push(`Phase sans tâche : ${p.id}`);
  if (!c.taches.some((t) => t.id === c.site.exemple)) erreurs.push(`site.json : tâche d'exemple inconnue « ${c.site.exemple} »`);
  for (const p of c.site.profils) if (p.a > c.phases.length || p.de > p.a) erreurs.push(`site.json : profil « ${p.titre} » hors des phases`);
  return erreurs;
}

let cache: { dossier: string; contenu: Contenu } | undefined;

/** Lit et valide tout le contenu. Lève une erreur (et fait échouer le build) au moindre problème. */
export function chargerContenu(dossier = trouverDossierContenu()): Contenu {
  if (cache?.dossier === dossier) return cache.contenu;
  const taches = tachesSchema.parse(lire(path.join(dossier, "taches.json")));
  const projet = projetSchema.parse(lire(path.join(dossier, "projet.json")));
  const outils = outilsSchema.parse(lire(path.join(dossier, "outils.json")));
  const fichierSite = path.join(dossier, "site.json");
  const site = fs.existsSync(fichierSite) ? siteSchema.parse(lire(fichierSite)) : SITE_NF;
  const dossierFiches = path.join(dossier, "fiches");
  const fiches = (fs.existsSync(dossierFiches) ? fs.readdirSync(dossierFiches) : [])
    .filter((f) => f.endsWith(".json"))
    .map((f) => ficheSchema.parse(lire(path.join(dossierFiches, f))))
    .map((f) => ({ id: f.id, titre: titreFiche(f), competences: f.competences ?? [] }));
  const dossierCompetences = path.join(dossier, "competences");
  const competences = fs
    .readdirSync(dossierCompetences)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => z.array(z.object({ id: identifiant }).passthrough()).parse(lire(path.join(dossierCompetences, f))))
    .map((k) => k.id);

  const contenu: Contenu = {
    site,
    statut: taches.statut,
    phases: projet.phases.map((p) => ({ id: p.id, titre: p.titre })),
    taches: taches.taches,
    outils: outils.outils.map((o) => ({ id: o.id, nom: o.nom, categorie: o.categorie, competences: o.competences ?? [] })),
    categories: outils.categories.map((x) => ({ id: x.id, libelle: x.libelle })),
    fiches,
    competences,
  };
  const erreurs = verifier(contenu);
  if (erreurs.length) throw new Error(`Contenu invalide (${erreurs.length}) :\n- ${erreurs.join("\n- ")}`);
  cache = { dossier, contenu };
  return contenu;
}
