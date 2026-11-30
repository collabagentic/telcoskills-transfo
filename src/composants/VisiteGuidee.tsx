"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";

const CLE = "ts:visite-vue";

/** Les arrêts de la visite : un bloc de l'accueil (sélecteur CSS), un titre, une phrase. */
const ARRETS = [
  { cible: ".pa-tete", titre: "Ce que fait TelcoSkills", texte: "Vous venez du télécom : on vous dit quoi apprendre pour le cloud natif, dans quel ordre, en partant de ce que vous savez déjà." },
  { cible: ".pc-boite", titre: "Commencez ici", texte: "Trois questions sur votre métier. Pas de compte : vos réponses restent dans votre navigateur." },
  { cible: ".pc-chemin", titre: "Votre chemin", texte: "Il se recalcule à chaque réponse. Chaque étape dit pourquoi elle est là et mène à sa fiche." },
  { cible: ".pa-explorer", titre: "Pour voir plus large", texte: "Le projet type (qui fait quoi, à quelle phase), les outils par rôle, et toutes les compétences." },
  { cible: ".exemple-fiche", titre: "À quoi ressemble une fiche", texte: "Ce que vous faisiez, ce que ça devient, le réflexe à lâcher : chaque fiche part de votre pratique." },
  { cible: ".barre-recherche", titre: "Trouver n'importe quoi", texte: "Une fiche, une compétence, un outil : tapez quelques lettres, ou ⌘K." },
] as const;

type Cadre = { top: number; left: number; width: number; height: number };

const lireVue = () => {
  try {
    return window.localStorage.getItem(CLE) === "1";
  } catch {
    return false;
  }
};
const marquerVue = () => {
  try {
    window.localStorage.setItem(CLE, "1");
  } catch {
    /* stockage indisponible : la visite reviendra, ce n'est pas grave */
  }
};

/**
 * Visite guidée de la première visite : un projecteur glisse d'un bloc à l'autre, une bulle explique.
 * Elle ne revient plus une fois vue ou passée ; « Revoir la visite » la relance. Mouvement réduit respecté.
 */
export function VisiteGuidee({ toujours = false }: { toujours?: boolean }) {
  const [arret, setArret] = useState<number | null>(null);
  const [cadre, setCadre] = useState<Cadre | null>(null);
  const [vue, setVue] = useState(false);

  // Le stockage n'est lu qu'après hydratation, dans un rappel : rien au rendu serveur.
  useEffect(() => {
    const t = setTimeout(() => {
      const deja = lireVue();
      setVue(deja);
      if (toujours || !deja) setArret(0);
    }, 700);
    return () => clearTimeout(t);
  }, [toujours]);

  const mesurer = useCallback(() => {
    if (arret === null) return;
    const el = document.querySelector(ARRETS[arret].cible);
    if (!el) return setCadre(null);
    const r = el.getBoundingClientRect();
    const n = { top: r.top - 8, left: r.left - 8, width: r.width + 16, height: Math.min(r.height + 16, window.innerHeight - 24) };
    // Pas de rendu si rien n'a bougé (la mesure tourne à chaque image).
    setCadre((c) => (c && Math.abs(c.top - n.top) < 0.5 && Math.abs(c.left - n.left) < 0.5 && Math.abs(c.width - n.width) < 0.5 && Math.abs(c.height - n.height) < 0.5 ? c : n));
  }, [arret]);

  useLayoutEffect(() => {
    if (arret === null) return;
    const el = document.querySelector(ARRETS[arret].cible);
    const doux = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "center", behavior: doux ? "smooth" : "auto" });
    // Le projecteur suit le bloc à chaque image : défilement, redimensionnement, polices et contenus qui s'affichent après coup.
    let image = 0;
    const suivre = () => {
      mesurer();
      image = requestAnimationFrame(suivre);
    };
    image = requestAnimationFrame(suivre);
    return () => cancelAnimationFrame(image);
  }, [arret, mesurer]);

  const fermer = useCallback(() => {
    marquerVue();
    setVue(true);
    setArret(null);
    setCadre(null);
  }, []);
  const suivant = useCallback(() => setArret((a) => (a === null ? null : a + 1 < ARRETS.length ? a + 1 : (fermer(), null))), [fermer]);

  useEffect(() => {
    if (arret === null) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
      if (e.key === "ArrowRight") suivant();
      if (e.key === "ArrowLeft") setArret((a) => (a ? a - 1 : a));
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [arret, fermer, suivant]);

  if (arret === null) {
    return vue ? (
      <button type="button" className="vg-revoir" onClick={() => setArret(0)}>
        Revoir la visite
      </button>
    ) : null;
  }

  const a = ARRETS[arret];
  // Place de la bulle : sous le bloc s'il y a la place, sinon au-dessus, sinon en bas de l'écran par-dessus le bloc.
  const H = typeof window === "undefined" ? 800 : window.innerHeight;
  const W = typeof window === "undefined" ? 1024 : window.innerWidth;
  const largeur = Math.min(352, W - 32);
  const BULLE = 230;
  const left = cadre ? Math.max(16, Math.min(cadre.left, W - largeur - 16)) : 16;
  const bulle: React.CSSProperties = !cadre
    ? { top: 96, left, width: largeur }
    : H - (cadre.top + cadre.height) >= BULLE + 12
      ? { top: cadre.top + cadre.height + 12, left, width: largeur }
      : cadre.top >= BULLE + 12
        ? { bottom: H - cadre.top + 12, left, width: largeur }
        : { bottom: 16, left, width: largeur };

  return (
    <div className="vg" role="dialog" aria-modal="false" aria-labelledby="vg-titre">
      {cadre ? <div className="vg-projecteur" style={cadre} aria-hidden="true" /> : <div className="vg-voile" aria-hidden="true" />}
      <div className="vg-bulle" style={bulle} key={arret}>
        <p className="vg-ou">
          Visite · {arret + 1} sur {ARRETS.length}
        </p>
        <h2 id="vg-titre">{a.titre}</h2>
        <p>{a.texte}</p>
        <div className="vg-points" aria-hidden="true">
          {ARRETS.map((x, i) => (
            <span key={x.cible} data-actif={i === arret ? "oui" : "non"} />
          ))}
        </div>
        <div className="vg-actions">
          <button type="button" className="vg-passer" onClick={fermer}>
            Passer
          </button>
          {arret > 0 ? (
            <button type="button" className="pd-btn" onClick={() => setArret(arret - 1)}>
              Précédent
            </button>
          ) : null}
          <button type="button" className="pd-btn pd-btn-principal" onClick={suivant} autoFocus>
            {arret + 1 < ARRETS.length ? "Suivant" : "C'est parti"}
          </button>
        </div>
      </div>
    </div>
  );
}
