import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionsTache } from "@/composants/ActionsTache";
import { CarteTache } from "@/composants/CarteTache";
import { chargerContenu } from "@/lib/contenu";
import { vuesTaches } from "@/lib/vues";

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

/** Écran « Une tâche » : la carte en grand, partageable par lien. */
export default async function PageTache({ params }: Props) {
  const { id } = await params;
  const t = vuesTaches(chargerContenu()).find((x) => x.id === id);
  if (!t) notFound();
  return (
    <>
      <p className="retour">
        <Link href="/mes-taches">← Mes tâches</Link>
      </p>
      <CarteTache t={t} niveau="h1" actions={<ActionsTache id={t.id} />} />
    </>
  );
}
