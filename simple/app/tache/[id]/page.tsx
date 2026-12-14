import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionsTache } from "@/composants/ActionsTache";
import { Comprendre, Gestes, Outils, Signaler } from "@/composants/CarteTache";
import { chargerContenu } from "@/lib/contenu";
import { vuesPhases, vuesTaches } from "@/lib/vues";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return chargerContenu().taches.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const t = vuesTaches(chargerContenu()).find((x) => x.id === id);
  if (!t) return { title: "Tâche" };
  const description = `Phase ${t.phase.numero} · ${t.phase.titre}. ${t.gestes.length} gestes concrets, chacun avec sa documentation officielle.`;

  return { title: t.titre, description, openGraph: { title: t.titre, description } };
}

/** Écran « Une tâche » : les gestes au centre, la place dans la NF journey et les outils à côté. */
export default async function PageTache({ params }: Props) {
  const { id } = await params;
  const c = chargerContenu();
  const t = vuesTaches(c).find((x) => x.id === id);
  if (!t) notFound();
  const phases = vuesPhases(c);
  return (
    <div className="page-tache">
      <div className="page-tache-principal">
        <p className="retour">
          <Link href="/mes-taches">← Mes tâches</Link>
        </p>
        <p className="surtitre surtitre-clair">
          Phase {t.phase.numero} · {t.phase.titre}
        </p>
        <h1 className="page-tache-titre">{t.titre}</h1>
        <h2 className="sous-titre">Comment faire</h2>
        <Gestes gestes={t.gestes} />
        <Signaler t={t} />
      </div>

      <aside className="page-tache-cote" aria-label="Autour de cette tâche">
        <ActionsTache id={t.id} />
        <div className="bloc">
          <h2 className="etiquette">Dans la {c.site.chemin}</h2>
          <ol className="mini-journey">
            {phases.map((p) => (
              <li key={p.id} className={p.id === t.phase.id ? "mini-ici" : undefined} aria-current={p.id === t.phase.id ? "step" : undefined}>
                <span className="mini-num">{p.numero}</span>
                <span className="mini-titre">{p.titre}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="bloc">
          <Outils outils={t.outils} />
        </div>
        <Comprendre t={t} />
      </aside>
    </div>
  );
}
