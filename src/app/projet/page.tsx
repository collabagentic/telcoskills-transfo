import type { Metadata } from "next";
import Link from "next/link";
import { AnimationProjet } from "@/composants/AnimationProjet";
import { ProjetVue } from "@/composants/ProjetVue";
import { chargerContenu } from "@/contenu/charger";
import "./projet.css";

export const metadata: Metadata = {
  title: "Le projet",
  description: "Déployer un cœur 5G sur un CaaS, phase par phase : qui fait quoi, quels livrables, et à quoi sert chaque compétence.",
};

export default function PageProjet() {
  const c = chargerContenu();
  const p = c.projet;
  const premiereFiche = new Map<string, string>();
  for (const f of c.fiches) for (const id of f.competences) if (!premiereFiche.has(id)) premiereFiche.set(id, f.id);
  const citees = new Set(p.phases.flatMap((ph) => ph.activites.flatMap((a) => a.competences)));
  const competences = Object.fromEntries(
    c.competences.filter((x) => citees.has(x.id)).map((x) => [x.id, { titre: x.titre, fiche: premiereFiche.get(x.id) }]),
  );

  const libelle = new Map(p.roles.map((r) => [r.id, r.libelle]));
  // Pour l'animation : les trois rôles les plus présents dans chaque phase et son premier livrable.
  const phasesAnimees = p.phases.map((ph) => {
    const n = new Map<string, number>();
    for (const a of ph.activites) for (const r of a.roles) n.set(r, (n.get(r) ?? 0) + 1);
    const roles = [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([r]) => libelle.get(r) ?? r);
    return { id: ph.id, titre: ph.titre, objectif: ph.objectif, livrable: ph.livrables[0], roles };
  });

  return (
    <article className="projet lecture">
      <p className="sur-titre">Le projet</p>
      <h1>{p.titre}</h1>
      <p className="projet-chapeau">{p.resume}</p>
      <AnimationProjet phases={phasesAnimees} />
      <p className="projet-hypotheses">
        <strong>Hypothèses.</strong> {p.contexte}
      </p>
      <p className="projet-aide">
        {p.phases.length} phases, {p.roles.length} rôles. {p.source} Les outils de chaque rôle sont sur la page <Link href="/outils">Les outils</Link>.
      </p>
      <ProjetVue projet={p} competences={competences} />
    </article>
  );
}
