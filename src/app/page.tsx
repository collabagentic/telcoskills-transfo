import "./accueil.css";
import { SuiteAccueil } from "@/composants/SuiteAccueil";
import { VisiteGuidee } from "@/composants/VisiteGuidee";
import { chargerContenu } from "@/contenu/charger";

/** Accueil : ce que fait le site en trois temps, la discussion qui donne un premier pas, trois portes, un exemple ; visite guidée à la première visite. */
export default function Accueil() {
  const c = chargerContenu();
  return (
    <div className="pa">
      <section className="pa-tete pa-tete-large">
        <p className="pa-sur">Du télécom au cloud natif</p>
        <h1>Passez au cloud natif sans repartir de zéro.</h1>
        <ol className="pv-temps">
          <li>
            <b>Dites-nous votre métier</b>
            <span>Trois questions, sans compte. Rien ne quitte votre navigateur.</span>
          </li>
          <li>
            <b>Recevez votre chemin</b>
            <span>Les compétences à apprendre, dans l&apos;ordre, avec la raison de chacune.</span>
          </li>
          <li>
            <b>Apprenez à partir de ce que vous savez</b>
            <span>Chaque fiche part de votre pratique, montre ce qui change, puis vous met à l&apos;épreuve.</span>
          </li>
        </ol>
        <p className="pa-chiffres">
          {c.competences.length} compétences · {c.fiches.length} fiches sourcées · un projet type en {c.projet.phases.length} phases · {c.outils.outils.length} outils open
          source · gratuit, sans compte
        </p>
      </section>
      <SuiteAccueil />
      <VisiteGuidee />
    </div>
  );
}
