import "./accueil.css";
import { AccueilValeur, type DonneesValeur, type Point } from "@/composants/AccueilValeur";
import { chargerContenu } from "@/contenu/charger";
import { donneesPubliques } from "@/contenu/publiques";
import { recombiner, type Reponses } from "@/lib/parcours";
import { CLE_PARCOURS } from "@/lib/cle";

/** Profil d'illustration de la scène « vous ne repartez pas de zéro ». */
const PROFIL: Reponses = { metier: "exploitation" };

/**
 * Qui a déjà répondu part tout de suite sur son cockpit, avant même que la page se dessine (pas de flash).
 * « ?voir » dans l'adresse garde la page de valeur.
 */
const RETOUR = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(CLE_PARCOURS)})||"null");if(p&&p.reponses&&Object.keys(p.reponses).length&&location.search.indexOf("voir")<0)location.replace("/cockpit")}catch(e){}`;

/** Accueil : la promesse (un objectif, seulement ce qui manque), deux scènes qui l'expliquent, un seul bouton vers les questions. */
export default function Accueil() {
  const c = chargerContenu();
  const pub = donneesPubliques();
  const feuille = recombiner(pub.graphe, pub.questions, PROFIL, pub.domaines);
  const acquises = new Set(feuille.acquises);
  const chemin = new Set(feuille.etapes.map((e) => e.id));
  const ordre = c.domaines.map((d) => d.id);
  const points: Point[] = [...pub.graphe]
    .sort((a, b) => ordre.indexOf(a.domaine) - ordre.indexOf(b.domaine))
    .map((g) => ({ id: g.id, etat: acquises.has(g.id) ? "acquise" : chemin.has(g.id) ? "chemin" : "hors" }));

  const avecPhase = feuille.etapes.find((e) => /phase \d+/.test(e.pourquoi));
  const metier = pub.questions.find((q) => q.id === "metier")?.options.find((o) => o.id === PROFIL.metier)?.libelle ?? "";
  const d: DonneesValeur = {
    points,
    profil: `« ${metier} »`,
    nbAcquises: acquises.size,
    nbChemin: chemin.size,
    phases: c.projet.phases.map((p) => p.titre),
    etape: avecPhase ? { titre: avecPhase.titre, pourquoi: avecPhase.pourquoi, phase: Number(/phase (\d+)/.exec(avecPhase.pourquoi)![1]) } : null,
  };
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: RETOUR }} />
      <AccueilValeur d={d} />
    </>
  );
}
