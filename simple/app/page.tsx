import Link from "next/link";
import { Gestes } from "@/composants/CarteTache";
import { chargerContenu } from "@/lib/contenu";
import { SITE_EXISTANT, vuesPhases, vuesTaches } from "@/lib/vues";

/** Tâche montrée en exemple dans le haut de page : un geste très télécom, traduit en cloud natif. */
const EXEMPLE = "matrice-flux";

/** Trois profils, chacun rattaché à un tronçon de la NF journey (numéros de phase). */
const PROFILS = [
  { titre: "Vous concevez", texte: "Architecte ou ingénieur d'avant-vente : exigences, HLD, dimensionnement, matrice de flux.", de: 1, a: 3 },
  { titre: "Vous construisez et intégrez", texte: "Ingénieur plateforme ou intégration : cluster, réseaux secondaires, NF d'éditeurs, tests.", de: 4, a: 6 },
  { titre: "Vous exploitez", texte: "Recette, mise en production, supervision, incidents, mises à jour, sauvegardes.", de: 7, a: 9 },
];

const QUESTIONS = [
  {
    q: "C'est quoi, la « NF journey » ?",
    r: "Le chemin d'une fonction réseau (NF) conteneurisée, du cadrage à l'exploitation, en 9 phases. C'est le fil qui range toutes les tâches du site.",
  },
  {
    q: "Faut-il créer un compte ?",
    r: "Non. Le site est gratuit et sans compte. Les tâches que vous cochez restent dans votre navigateur : rien n'est envoyé.",
  },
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
];

/** Page d'accueil : ce que c'est, pour qui, comment ça marche, pourquoi s'y fier, puis on passe au choix. */
export default function Accueil() {
  const c = chargerContenu();
  const phases = vuesPhases(c);
  const taches = vuesTaches(c);
  const nbGestes = taches.reduce((n, t) => n + t.gestes.length, 0);
  const nbSources = new Set(taches.flatMap((t) => t.gestes.map((g) => g.source.url))).size;
  const exemple = taches.find((t) => t.id === EXEMPLE) ?? taches[0];
  const parPhase = (n: number) => taches.filter((t) => t.phase.numero === n).length;

  return (
    <div className="landing">
      {/* 1. Promesse */}
      <section className="hero hero-landing" aria-labelledby="promesse">
        <div className="hero-texte">
          <p className="surtitre">Pour les ingénieurs télécom qui passent au cloud natif</p>
          <h1 id="promesse" className="hero-titre">
            Les bons gestes pour déployer vos NF sur <span className="degrade">Kubernetes</span>.
          </h1>
          <p className="hero-chapo">
            Cochez ce que vous avez à faire. Pour chaque tâche, TelcoSkills vous donne 3 à 5 gestes concrets, dans l'ordre, chacun avec le lien
            vers sa documentation officielle.
          </p>
          <div className="hero-actions">
            <Link className="bouton bouton-grand" href="/choisir">
              Choisir mes tâches <span aria-hidden="true">→</span>
            </Link>
            <a className="lien-fort" href="#comment">
              Comment ça marche
            </a>
          </div>
          <ul className="rassurance">
            <li>Gratuit</li>
            <li>Sans compte</li>
            <li>Rien n'est envoyé</li>
          </ul>
        </div>

        <figure className="apercu" aria-label={`Exemple : la tâche « ${exemple.titre} »`}>
          <div className="apercu-barre" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="apercu-corps">
            <p className="surtitre surtitre-clair">
              Exemple · Phase {exemple.phase.numero}
            </p>
            <p className="apercu-titre">{exemple.titre}</p>
            <Gestes gestes={exemple.gestes.slice(0, 3)} />
            <Link className="apercu-lien" href={`/tache/${exemple.id}`}>
              Voir la tâche complète <span aria-hidden="true">→</span>
            </Link>
          </div>
        </figure>
      </section>

      {/* 2. Chiffres */}
      <section className="chiffres" aria-label="En chiffres">
        <p>
          <strong>{phases.length}</strong> phases de la NF journey
        </p>
        <p>
          <strong>{taches.length}</strong> tâches
        </p>
        <p>
          <strong>{nbGestes}</strong> gestes concrets
        </p>
        <p>
          <strong>{nbSources}</strong> pages de documentation citées
        </p>
      </section>

      {/* 3. Pour qui */}
      <section className="section" aria-labelledby="pour-qui">
        <p className="surtitre">Pour qui</p>
        <h2 id="pour-qui" className="section-titre">
          Vous savez faire en télécom. Il vous manque le geste en cloud natif.
        </h2>
        <p className="section-chapo">
          Pas un cours, pas une feuille de route de deux ans : la liste de ce qu'il faut faire, maintenant, pour la tâche qui est sur votre bureau.
        </p>
        <ul className="profils">
          {PROFILS.map((p) => (
            <li key={p.titre} className="profil">
              <p className="profil-phases">
                Phases {p.de} à {p.a}
              </p>
              <h3 className="profil-titre">{p.titre}</h3>
              <p>{p.texte}</p>
              <p className="profil-nb">
                {taches.filter((t) => t.phase.numero >= p.de && t.phase.numero <= p.a).length} tâches
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Comment ça marche */}
      <section id="comment" className="section" aria-labelledby="titre-comment">
        <p className="surtitre">Comment ça marche</p>
        <h2 id="titre-comment" className="section-titre">
          Trois étapes, aucune inscription.
        </h2>
        <ol className="etapes-3">
          <li>
            <span className="etapes-num" aria-hidden="true">
              1
            </span>
            <h3>Cochez vos tâches</h3>
            <p>Les tâches sont rangées par phase de la NF journey. Cochez celles qui vous concernent, une ou dix.</p>
          </li>
          <li>
            <span className="etapes-num" aria-hidden="true">
              2
            </span>
            <h3>Suivez les gestes</h3>
            <p>Pour chaque tâche : 3 à 5 gestes dans l'ordre, la source officielle de chacun, les outils qui servent.</p>
          </li>
          <li>
            <span className="etapes-num" aria-hidden="true">
              3
            </span>
            <h3>Cochez « Fait »</h3>
            <p>Votre liste reste dans votre navigateur. Revenez quand vous voulez, elle vous attend.</p>
          </li>
        </ol>
      </section>

      {/* 5. La NF journey */}
      <section className="section" aria-labelledby="titre-journey">
        <p className="surtitre">La NF journey</p>
        <h2 id="titre-journey" className="section-titre">
          Du cadrage à l'exploitation, en 9 phases.
        </h2>
        <ol className="frise">
          {phases.map((p) => (
            <li key={p.id}>
              <span className="frise-num">{p.numero}</span>
              <span className="frise-titre">{p.titre}</span>
              <span className="frise-nb">{parPhase(p.numero)} tâches</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 6. Pourquoi s'y fier */}
      <section className="section" aria-labelledby="titre-confiance">
        <p className="surtitre">Pourquoi s'y fier</p>
        <h2 id="titre-confiance" className="section-titre">
          Rien d'inventé, rien à vendre.
        </h2>
        <ul className="garanties">
          <li>
            <h3>Une source par geste</h3>
            <p>Chaque geste a été confronté au texte de sa page : documentation Kubernetes, CNCF, normes 3GPP via l'ETSI, guides SRE.</p>
          </li>
          <li>
            <h3>Neutre vis-à-vis des fournisseurs</h3>
            <p>Aucun produit poussé dans un choix. Les outils sont cités à égalité, par ordre alphabétique.</p>
          </li>
          <li>
            <h3>Ouvert aux corrections</h3>
            <p>Le contenu est en relecture. Chaque tâche a un lien « Signaler une erreur » vers un ticket public.</p>
          </li>
        </ul>
      </section>

      {/* 7. Questions */}
      <section className="section" aria-labelledby="titre-faq">
        <p className="surtitre">Questions</p>
        <h2 id="titre-faq" className="section-titre">
          Ce qu'on nous demande.
        </h2>
        <div className="faq">
          {QUESTIONS.map((x) => (
            <details key={x.q}>
              <summary>{x.q}</summary>
              <p>{x.r}</p>
            </details>
          ))}
        </div>
        <p className="faq-plus">
          Pour comprendre le pourquoi plutôt que le comment : <a href={SITE_EXISTANT}>le site TelcoSkills complet</a>.
        </p>
      </section>

      {/* 8. Appel final */}
      <section className="final" aria-labelledby="titre-final">
        <h2 id="titre-final" className="final-titre">
          Qu'avez-vous à faire cette semaine ?
        </h2>
        <p>Cochez-le. Les gestes suivent.</p>
        <Link className="bouton bouton-grand bouton-clair" href="/choisir">
          Choisir mes tâches <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
