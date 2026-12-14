// Ce qui distingue une instance du site : nom, promesse, chemin, profils, questions.
// Une instance le déclare dans site.json, à côté de son taches.json. Sans site.json : l'instance TelcoSkills (NF journey).
import { z } from "zod";

const texte = (max: number) => z.string().trim().min(1).max(max);
const url = z.string().regex(/^https:\/\//);

export const siteSchema = z
  .object({
    /** Le nom en deux morceaux, le second en couleur ; les espaces sont gardés. */
    marque: z.tuple([z.string().min(1).max(20), z.string().min(1).max(20)]),
    titre: texte(90),
    description: texte(220),
    /** Le nom du chemin le long duquel les tâches sont rangées. */
    chemin: texte(40),
    hero: z.object({ surtitre: texte(80), titre: z.tuple([z.string(), texte(30), z.string()]), chapo: texte(260) }).strict(),
    exemple: z.string(),
    pourQui: z.object({ titre: texte(120), chapo: texte(260) }).strict(),
    profils: z.array(z.object({ titre: texte(40), texte: texte(160), de: z.number().int().min(1), a: z.number().int().min(1) }).strict()).min(1).max(4),
    journeyTitre: texte(80),
    garanties: z.array(z.object({ titre: texte(60), texte: texte(200) }).strict()).min(1).max(4),
    questions: z.array(z.object({ q: texte(100), r: texte(400) }).strict()).min(1),
    final: z.object({ titre: texte(80), texte: texte(120) }).strict(),
    /** Le site complet vers lequel pointent les fiches « Pour comprendre », ou null. */
    siteComplet: url.nullable(),
    /** Le dépôt public où l'on signale une erreur. */
    depot: url,
    /** L'habillage : « standard » (clair, accent bleu) ou « orange » (charte Orange, usage interne). */
    theme: z.enum(["standard", "orange"]).default("standard"),
  })
  .strict();

export type Site = z.infer<typeof siteSchema>;

export const SITE_NF: Site = {
  marque: ["Telco", "Skills"],
  titre: "TelcoSkills · Les bons gestes pour déployer vos NF sur Kubernetes",
  description:
    "Cochez ce que vous voulez faire le long de la NF journey : TelcoSkills vous donne les gestes concrets, chacun avec sa documentation officielle.",
  chemin: "NF journey",
  hero: {
    surtitre: "Pour les ingénieurs télécom qui passent au cloud natif",
    titre: ["Les bons gestes pour déployer vos NF sur ", "Kubernetes", "."],
    chapo:
      "Cochez ce que vous avez à faire. Pour chaque tâche, TelcoSkills vous donne 3 à 5 gestes concrets, dans l'ordre, chacun avec le lien vers sa documentation officielle.",
  },
  exemple: "matrice-flux",
  pourQui: {
    titre: "Vous savez faire en télécom. Il vous manque le geste en cloud natif.",
    chapo: "Pas un cours, pas une feuille de route de deux ans : la liste de ce qu'il faut faire, maintenant, pour la tâche qui est sur votre bureau.",
  },
  profils: [
    { titre: "Vous concevez", texte: "Architecte ou ingénieur d'avant-vente : exigences, HLD, dimensionnement, matrice de flux.", de: 1, a: 3 },
    { titre: "Vous construisez et intégrez", texte: "Ingénieur plateforme ou intégration : cluster, réseaux secondaires, NF d'éditeurs, tests.", de: 4, a: 6 },
    { titre: "Vous exploitez", texte: "Recette, mise en production, supervision, incidents, mises à jour, sauvegardes.", de: 7, a: 9 },
  ],
  journeyTitre: "Du cadrage à l'exploitation, en 9 phases.",
  garanties: [
    { titre: "Une source par geste", texte: "Chaque geste a été confronté au texte de sa page : documentation Kubernetes, CNCF, normes 3GPP via l'ETSI, guides SRE." },
    { titre: "Neutre vis-à-vis des fournisseurs", texte: "Aucun produit poussé dans un choix. Les outils sont cités à égalité, par ordre alphabétique." },
    { titre: "Ouvert aux corrections", texte: "Le contenu est en relecture. Chaque tâche a un lien « Signaler une erreur » vers un ticket public." },
  ],
  questions: [
    {
      q: "C'est quoi, la « NF journey » ?",
      r: "Le chemin d'une fonction réseau (NF) conteneurisée, du cadrage à l'exploitation, en 9 phases. C'est le fil qui range toutes les tâches du site.",
    },
    { q: "Faut-il créer un compte ?", r: "Non. Le site est gratuit et sans compte. Les tâches que vous cochez restent dans votre navigateur : rien n'est envoyé." },
    {
      q: "D'où viennent les gestes ?",
      r: "Chaque geste renvoie à sa documentation officielle : Kubernetes, CNCF, normes 3GPP publiées par l'ETSI, guides SRE de Google, documentation des projets open source. Cliquez la source pour vérifier.",
    },
    {
      q: "Le site pousse-t-il un produit ?",
      r: "Non. Aucun produit n'est mis en avant dans un choix ; les outils sont listés à égalité, par ordre alphabétique. Seule la tâche « Déployer un cluster OpenShift » nomme une distribution : c'est son sujet.",
    },
    {
      q: "Le contenu est-il validé ?",
      r: "Pas encore entièrement : il est en relecture par des praticiens. Une erreur ? Le lien « Signaler une erreur » de chaque tâche ouvre un ticket public.",
    },
    {
      q: "Et si je veux comprendre plutôt que faire ?",
      r: "Chaque tâche renvoie, quand elle existe, vers une fiche du site TelcoSkills complet, qui part de ce que vous savez déjà en télécom.",
    },
  ],
  final: { titre: "Qu'avez-vous à faire cette semaine ?", texte: "Cochez-le. Les gestes suivent." },
  siteComplet: "https://telcoskills-transfo.vercel.app",
  depot: "https://github.com/collabagentic/telcoskills-transfo",
  theme: "standard",
};
