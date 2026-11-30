import Link from "next/link";
import { ConversationAccueil } from "@/composants/ConversationAccueil";
import { ExempleFiche } from "@/composants/ExempleFiche";
import { chargerContenu } from "@/contenu/charger";
import { donneesPubliques } from "@/contenu/publiques";
import { FICHE_EXEMPLE } from "@/lib/site";

/** L'accueil sous la promesse : la discussion, les trois portes avec un aperçu, l'exemple avant / après. */
export function SuiteAccueil() {
  const c = chargerContenu();
  const fiche = c.fiches.find((f) => f.id === FICHE_EXEMPLE);
  const p = c.projet;
  const parDomaine = c.domaines.map((d) => ({ ...d, n: c.competences.filter((x) => x.domaine === d.id).length }));
  return (
    <>
      <ConversationAccueil donnees={donneesPubliques()} />

      <section className="pa-explorer" aria-label="Explorer">
        <Link href="/projet" className="pa-bloc">
          <span className="pa-bloc-sur">Le projet</span>
          <h2>À quoi sert chaque compétence</h2>
          <p>
            {p.titre} : {p.phases.length} phases, {p.roles.length} rôles, qui fait quoi et quand.
          </p>
          <ol className="pa-phases">
            {p.phases.map((ph, i) => (
              <li key={ph.id}>
                <span>{i + 1}</span>
                {ph.titre}
              </li>
            ))}
          </ol>
        </Link>
        <Link href="/outils" className="pa-bloc">
          <span className="pa-bloc-sur">Les outils</span>
          <h2>Avec quoi on travaille</h2>
          <p>{c.outils.outils.length} outils open source, groupés par fonction, filtrables par rôle.</p>
          <ul className="pa-puces">
            {c.outils.outils.slice(0, 18).map((o) => (
              <li key={o.id}>{o.nom}</li>
            ))}
          </ul>
        </Link>
        <Link href="/competences" className="pa-bloc">
          <span className="pa-bloc-sur">Les compétences</span>
          <h2>Tout le référentiel</h2>
          <p>
            {c.competences.length} compétences en {c.domaines.length} domaines, chacune avec ses prérequis et ses ressources.
          </p>
          <ul className="pa-domaines">
            {parDomaine.map((d) => (
              <li key={d.id}>
                {d.nom}
                <span>{d.n}</span>
              </li>
            ))}
          </ul>
        </Link>
      </section>

      {fiche ? <ExempleFiche fiche={fiche} /> : null}
    </>
  );
}
