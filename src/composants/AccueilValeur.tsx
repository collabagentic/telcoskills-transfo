"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useParcours } from "@/lib/stockage";

export type Paire = { avant: string; apres: string; fiche: string };
export type Point = { id: string; etat: "acquise" | "chemin" | "hors" };
export type DonneesValeur = {
  paires: Paire[];
  points: Point[];
  profil: string;
  nbAcquises: number;
  nbChemin: number;
  phases: string[];
  etape: { titre: string; pourquoi: string; phase: number } | null;
};

/** Fait apparaître une scène quand elle entre à l'écran (une fois). */
function useVu<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setVu(true);
        o.disconnect();
      }
    }, { threshold: 0.35 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return [ref, vu] as const;
}

/**
 * Prototype : la page de valeur pour qui découvre. Trois scènes animées au défilement, un seul bouton.
 * Qui a déjà répondu est envoyé directement sur son cockpit (sauf ?voir dans l'adresse, pour le prototype).
 */
export function AccueilValeur({ d }: { d: DonneesValeur }) {
  const parcours = useParcours();
  const router = useRouter();
  const aRepondu = !!parcours && Object.keys(parcours.reponses).length > 0;
  useEffect(() => {
    if (aRepondu && !window.location.search.includes("voir")) router.replace("/cockpit");
  }, [aRepondu, router]);

  return (
    <div className="av">
      <Ouverture paires={d.paires} />
      <SceneChemin d={d} />
      <SceneRaison d={d} />
      <section className="av-fin">
        <h2>Trois questions. Sans compte.</h2>
        <p>Vos réponses restent dans votre navigateur. La prochaine fois, vous arrivez directement sur votre chemin.</p>
        <Link href="/commencer" className="ae-btn">
          Trouver mon chemin
        </Link>
        <nav className="av-autres" aria-label="Découvrir sans s'engager">
          <Link href="/projet">Le projet type</Link>
          <Link href="/outils">Les outils</Link>
          <Link href="/competences">Les compétences</Link>
        </nav>
      </section>
    </div>
  );
}

function Ouverture({ paires }: { paires: Paire[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % paires.length), 2800);
    return () => clearInterval(t);
  }, [paires.length]);
  const p = paires[i];
  return (
    <section className="av-ouverture">
      <p className="ae-sur">Telco cloud · plateformes et fonctions réseau</p>
      <h1>
        Vous connaissez déjà le métier.{" "}
        <br />
        <span>Il a changé de nom.</span>
      </h1>
      <div className="av-morph" aria-live="off">
        <span key={"a" + i} className="av-avant">
          {p.avant}
        </span>
        <span key={"f" + i} className="av-fleche" aria-hidden="true">
          ↓
        </span>
        <span key={"b" + i} className="av-apres">
          {p.apres}
        </span>
      </div>
      <p className="ae-sous">
        Pour ceux qui construisent les plateformes telco cloud et ceux qui y embarquent leurs fonctions réseau. Le site part de ce que vous faites aujourd&apos;hui
        et vous montre ce qui change, compétence par compétence.
      </p>
      <Link href="/commencer" className="ae-btn">
        Trouver mon chemin
      </Link>
      <a href="#av-chemin" className="av-defiler" aria-label="Voir comment ça marche">
        Comment ça marche ↓
      </a>
    </section>
  );
}

function SceneChemin({ d }: { d: DonneesValeur }) {
  const [ref, vu] = useVu<HTMLElement>();
  return (
    <section id="av-chemin" ref={ref} className="av-scene" data-vu={vu || undefined}>
      <p className="av-num">1</p>
      <h2>Vous ne repartez pas de zéro.</h2>
      <p className="av-texte">
        Le référentiel compte {d.points.length} compétences. Pour un profil {d.profil}, {d.nbAcquises} sont déjà acquises et {d.nbChemin} restent à apprendre, dans
        l&apos;ordre.
      </p>
      <div className="av-points" aria-hidden="true">
        {d.points.map((p, k) => (
          <i key={p.id} data-etat={p.etat} style={{ "--k": k } as React.CSSProperties} />
        ))}
      </div>
      <p className="av-legende">
        <span data-etat="acquise">déjà acquises</span>
        <span data-etat="chemin">votre chemin</span>
        <span data-etat="hors">hors de votre métier</span>
      </p>
    </section>
  );
}

function SceneRaison({ d }: { d: DonneesValeur }) {
  const [ref, vu] = useVu<HTMLElement>();
  const e = d.etape;
  return (
    <section ref={ref} className="av-scene" data-vu={vu || undefined}>
      <p className="av-num">2</p>
      <h2>Chaque étape a une raison.</h2>
      <p className="av-texte">Chaque compétence est rattachée au moment où elle sert, dans un projet type en {d.phases.length} phases.</p>
      <ol className="av-rail" style={{ "--n": d.phases.length, "--p": e?.phase ?? 1 } as React.CSSProperties}>
        {d.phases.map((t, k) => (
          <li key={t} data-cible={e && k + 1 === e.phase ? true : undefined} title={t}>
            <span>{k + 1}</span>
          </li>
        ))}
      </ol>
      {e ? (
        <div className="av-bulle">
          <b>{e.titre}</b>
          <span>{e.pourquoi}</span>
        </div>
      ) : null}
    </section>
  );
}
