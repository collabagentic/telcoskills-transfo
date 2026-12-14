import Link from "next/link";
import { Gestes } from "@/composants/CarteTache";
import { chargerContenu } from "@/lib/contenu";
import { vuesPhases, vuesTaches } from "@/lib/vues";

/** Page d'accueil : ce que c'est, pour qui, comment ça marche, pourquoi s'y fier, puis on passe au choix. Textes tirés du site.json de l'instance. */
export default function Accueil() {
  const c = chargerContenu();
  const { site } = c;
  const phases = vuesPhases(c);
  const taches = vuesTaches(c);
  const nbGestes = taches.reduce((n, t) => n + t.gestes.length, 0);
  const nbSources = new Set(taches.flatMap((t) => t.gestes.map((g) => g.source.url))).size;
  const exemple = taches.find((t) => t.id === site.exemple) ?? taches[0];
  const parPhase = (n: number) => taches.filter((t) => t.phase.numero === n).length;
  const [avant, accent, apres] = site.hero.titre;

  return (
    <div className="landing">
      {/* 1. Promesse */}
      <section className="hero hero-landing" aria-labelledby="promesse">
        <div className="hero-texte">
          <p className="surtitre">{site.hero.surtitre}</p>
          <h1 id="promesse" className="hero-titre">
            {avant}
            <span className="degrade">{accent}</span>
            {apres}
          </h1>
          <p className="hero-chapo">{site.hero.chapo}</p>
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
            <p className="surtitre surtitre-clair">Exemple · Phase {exemple.phase.numero}</p>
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
          <strong>{phases.length}</strong> phases de la {site.chemin}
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
          {site.pourQui.titre}
        </h2>
        <p className="section-chapo">{site.pourQui.chapo}</p>
        <ul className="profils">
          {site.profils.map((p) => (
            <li key={p.titre} className="profil">
              <p className="profil-phases">{p.de === p.a ? `Phase ${p.de}` : `Phases ${p.de} à ${p.a}`}</p>
              <h3 className="profil-titre">{p.titre}</h3>
              <p>{p.texte}</p>
              <p className="profil-nb">{taches.filter((t) => t.phase.numero >= p.de && t.phase.numero <= p.a).length} tâches</p>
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
            <p>Les tâches sont rangées par phase de la {site.chemin}. Cochez celles qui vous concernent, une ou dix.</p>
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

      {/* 5. Le chemin */}
      <section className="section" aria-labelledby="titre-journey">
        <p className="surtitre">{site.chemin}</p>
        <h2 id="titre-journey" className="section-titre">
          {site.journeyTitre}
        </h2>
        <ol className="frise" style={{ gridTemplateColumns: `repeat(${phases.length}, 1fr)` }}>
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
          {site.garanties.map((g) => (
            <li key={g.titre}>
              <h3>{g.titre}</h3>
              <p>{g.texte}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 7. Questions */}
      <section className="section" aria-labelledby="titre-faq">
        <p className="surtitre">Questions</p>
        <h2 id="titre-faq" className="section-titre">
          Ce qu'on nous demande.
        </h2>
        <div className="faq">
          {site.questions.map((x) => (
            <details key={x.q}>
              <summary>{x.q}</summary>
              <p>{x.r}</p>
            </details>
          ))}
        </div>
        {site.siteComplet ? (
          <p className="faq-plus">
            Pour comprendre le pourquoi plutôt que le comment : <a href={site.siteComplet}>le site TelcoSkills complet</a>.
          </p>
        ) : null}
      </section>

      {/* 8. Appel final */}
      <section className="final" aria-labelledby="titre-final">
        <h2 id="titre-final" className="final-titre">
          {site.final.titre}
        </h2>
        <p>{site.final.texte}</p>
        <Link className="bouton bouton-grand bouton-clair" href="/choisir">
          Choisir mes tâches <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
