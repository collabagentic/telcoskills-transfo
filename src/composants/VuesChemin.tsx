"use client";

import "@xyflow/react/dist/style.css";
import { Background, Controls, Handle, MarkerType, Position, ReactFlow, ReactFlowProvider, type Edge, type Node, type NodeProps } from "@xyflow/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Bloc, EtatEtape, Etape } from "@/lib/parcours";
import { ARBRE, calculerMetro, dispositionArbre, METRO } from "@/lib/vues";

/**
 * Vues Arbre et Métro du cockpit, reprises de la v4 (décision de l'auteur, 2026-12-09).
 * Chaque étape est un vrai lien vers sa fiche ; survoler ou parcourir au clavier une étape montre ses prérequis.
 */

type Commun = {
  blocs: Bloc[];
  etats: Record<string, EtatEtape>;
  suivante: string | null;
  objectif: string | null;
  nom: (domaine: string) => string;
  lien: (e: Etape) => string;
};

const LIBELLE_ETAT: Record<EtatEtape, string> = { faite: "faite", disponible: "à faire", "a-venir": "conseillée plus tard" };
const COURT: Record<EtatEtape, string> = { faite: "faite", disponible: "à faire", "a-venir": "plus tard" };
const LIGNES = 8;
const cache = "poignee";

type DonneesEtape = { etape: Etape; etat: EtatEtape; href: string; repere: string | null; estompe: boolean; survoler: (id: string | null) => void; [cle: string]: unknown };

function poignees(ids: [string, "source" | "target", Position][]) {
  return ids.map(([id, type, position]) => <Handle key={id} id={id} type={type} position={position} className={cache} isConnectable={false} />);
}

/* ---------- Arbre ---------- */

function NoeudArbre({ data }: NodeProps<Node<DonneesEtape>>) {
  const { etape, etat, href, repere, estompe, survoler } = data;
  return (
    <>
      {poignees([["haut", "target", Position.Top], ["bas", "source", Position.Bottom], ["haut-s", "source", Position.Top], ["bas-t", "target", Position.Bottom], ["gauche-t", "target", Position.Left], ["droite-t", "target", Position.Right]])}
      <Link
        href={href}
        className={`etape etape-${etat} niveau-${etape.niveau}${repere ? " etape-suivante" : ""}${estompe ? " etape-estompee" : ""} nodrag nopan`}
        style={{ width: ARBRE.noeudL, height: ARBRE.noeudH }}
        aria-label={`${etape.titre} — ${LIBELLE_ETAT[etat]}${repere ? ` — ${repere.toLowerCase()}` : ""}`}
        onMouseEnter={() => survoler(etape.id)}
        onMouseLeave={() => survoler(null)}
        onFocus={() => survoler(etape.id)}
        onBlur={() => survoler(null)}
      >
        <span className="etape-entete">
          <span className={`etat etat-${etat === "faite" ? "verifie" : "vide"}`} aria-hidden="true" />
          <span className="etape-genre">{COURT[etat]}</span>
          {repere ? <span className="etape-repere">{repere}</span> : etape.fiches.length > 0 ? <span className="etape-temps">Fiche</span> : null}
        </span>
        <span className="etape-titre">{etape.titre}</span>
      </Link>
    </>
  );
}

function EnteteArbre({ data }: NodeProps<Node<{ titre: string; faites: number; total: number }>>) {
  return (
    <>
      {poignees([["haut", "target", Position.Top], ["bas", "source", Position.Bottom], ["gauche", "source", Position.Left], ["droite", "source", Position.Right]])}
      <div className="vue-entete" style={{ width: ARBRE.enteteL, height: ARBRE.enteteH }}>
        <b>{data.titre}</b>
        <span>
          {data.faites}/{data.total} faites
        </span>
      </div>
    </>
  );
}

const TYPES_ARBRE = { etape: NoeudArbre, entete: EnteteArbre };
const idEntete = (d: string) => `domaine:${d}`;

function Arbre({ blocs, etats, suivante, objectif, nom, lien }: Commun) {
  const [survol, survoler] = useState<string | null>(null);
  const disposition = useMemo(() => dispositionArbre(blocs), [blocs]);
  const etapes = useMemo(() => blocs.flatMap((b) => b.etapes), [blocs]);
  const voisins = useMemo(() => {
    if (!survol) return null;
    const s = new Set([survol]);
    for (const e of etapes) for (const p of e.prerequis) if (e.id === survol || p === survol) s.add(e.id === survol ? p : e.id);
    return s;
  }, [survol, etapes]);

  const nodes: Node[] = [
    ...blocs.map((b) => ({
      id: idEntete(b.domaine),
      type: "entete",
      position: disposition.entetes.get(b.domaine)!,
      width: ARBRE.enteteL,
      height: ARBRE.enteteH,
      selectable: false,
      focusable: false,
      data: { titre: nom(b.domaine), faites: b.etapes.filter((e) => etats[e.id] === "faite").length, total: b.etapes.length },
    })),
    ...etapes.map((e) => ({
      id: e.id,
      type: "etape",
      position: disposition.noeuds.get(e.id)!,
      width: ARBRE.noeudL,
      height: ARBRE.noeudH,
      selectable: false,
      focusable: false,
      data: { etape: e, etat: etats[e.id] ?? "a-venir", href: lien(e), repere: e.id === objectif ? "Objectif" : e.id === suivante ? "Prochaine" : null, estompe: voisins ? !voisins.has(e.id) : false, survoler } satisfies DonneesEtape,
    })),
  ];

  const edges: Edge[] = [
    ...blocs.slice(1).map((b, i) => ({ id: `tronc-${i}`, source: idEntete(blocs[i].domaine), target: idEntete(b.domaine), sourceHandle: "bas", targetHandle: "haut", type: "straight", className: "arete-tronc", focusable: false })),
    ...etapes.map((e) => {
      const gauche = disposition.noeuds.get(e.id)!.cote === "gauche";
      return { id: `branche-${e.id}`, source: idEntete(e.domaine), target: e.id, sourceHandle: gauche ? "gauche" : "droite", targetHandle: gauche ? "droite-t" : "gauche-t", type: "smoothstep", className: `arete-branche${voisins && !voisins.has(e.id) ? " arete-estompee" : ""}`, focusable: false };
    }),
    ...(survol
      ? etapes.flatMap((e) =>
          e.prerequis
            .filter((p) => (e.id === survol || p === survol) && disposition.noeuds.has(p))
            .map((p) => {
              const descend = disposition.noeuds.get(p)!.y <= disposition.noeuds.get(e.id)!.y;
              return { id: `pre-${p}->${e.id}`, source: p, target: e.id, sourceHandle: descend ? "bas" : "haut-s", targetHandle: descend ? "haut" : "bas-t", type: "smoothstep", className: "arete-chemin", zIndex: 2, markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 }, focusable: false };
            }),
        )
      : []),
  ];

  return (
    <div className="carte vue-arbre" role="group" aria-label={`Arbre du chemin : ${etapes.length} étapes en ${blocs.length} domaines`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={TYPES_ARBRE}
        fitView
        fitViewOptions={{ nodes: [{ id: idEntete(blocs[0]?.domaine ?? "") }, ...(blocs[0]?.etapes ?? []).map((e) => ({ id: e.id }))], padding: 0.15, maxZoom: 1 }}
        minZoom={0.15}
        maxZoom={1.4}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={44} size={1} />
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
      <p className="carte-aide pastille">Un domaine par bloc · survolez une étape pour voir ses prérequis</p>
    </div>
  );
}

/* ---------- Métro ---------- */

const LARGEUR_STATION = METRO.pasX - 12;
const CENTRE_Y = 18;

type DonneesStation = DonneesEtape & { ligne: number; correspondance: boolean };

function Station({ data }: NodeProps<Node<DonneesStation>>) {
  const { etape, etat, href, repere, estompe, survoler, ligne, correspondance } = data;
  const poignee = { left: LARGEUR_STATION / 2, right: "auto", top: CENTRE_Y, transform: "translate(-50%, -50%)" } as const;
  return (
    <>
      <Handle type="target" position={Position.Left} className={cache} style={poignee} isConnectable={false} />
      <Handle type="source" position={Position.Right} className={cache} style={poignee} isConnectable={false} />
      <Link
        href={href}
        className={`station ligne-${ligne % LIGNES} station-${etat}${correspondance ? " station-correspondance" : ""}${repere ? " station-repere" : ""}${estompe ? " etape-estompee" : ""} nodrag nopan`}
        style={{ width: LARGEUR_STATION }}
        aria-label={`${etape.titre} — ${LIBELLE_ETAT[etat]}${correspondance ? " — correspondance" : ""}${repere ? ` — ${repere.toLowerCase()}` : ""}`}
        onMouseEnter={() => survoler(etape.id)}
        onMouseLeave={() => survoler(null)}
        onFocus={() => survoler(etape.id)}
        onBlur={() => survoler(null)}
      >
        <span className="station-point" style={{ height: CENTRE_Y * 2 }}>
          <i aria-hidden="true">{etat === "faite" ? "✓" : ""}</i>
        </span>
        <span className="station-titre">
          {repere ? <b>{repere} · </b> : null}
          {etape.titre}
        </span>
      </Link>
    </>
  );
}

function EtiquetteLigne({ data }: NodeProps<Node<{ titre: string; ligne: number }>>) {
  return (
    <>
      <Handle type="source" position={Position.Right} className={cache} style={{ top: CENTRE_Y }} isConnectable={false} />
      <div className={`ligne-etiquette ligne-${data.ligne % LIGNES}`} style={{ height: CENTRE_Y * 2 }}>
        {data.titre}
      </div>
    </>
  );
}

const TYPES_METRO = { station: Station, ligne: EtiquetteLigne };

function PlanMetro({ blocs, etats, suivante, objectif, nom, lien }: Commun) {
  const [survol, survoler] = useState<string | null>(null);
  const metro = useMemo(() => calculerMetro(blocs), [blocs]);
  const etapes = useMemo(() => blocs.flatMap((b) => b.etapes), [blocs]);
  const voisins = useMemo(() => {
    if (!survol) return null;
    const s = new Set([survol]);
    for (const e of etapes) for (const p of e.prerequis) if (e.id === survol || p === survol) s.add(e.id === survol ? p : e.id);
    return s;
  }, [survol, etapes]);

  const nodes: Node[] = [
    ...metro.lignes.map((l, i) => ({ id: `ligne:${l.domaine}`, type: "ligne", position: { x: -230, y: l.y }, width: 190, height: CENTRE_Y * 2, selectable: false, focusable: false, data: { titre: nom(l.domaine), ligne: i } })),
    ...etapes.map((e) => {
      const s = metro.stations.get(e.id)!;
      return {
        id: e.id,
        type: "station",
        position: { x: s.x - LARGEUR_STATION / 2, y: s.y },
        width: LARGEUR_STATION,
        selectable: false,
        focusable: false,
        data: { etape: e, etat: etats[e.id] ?? "a-venir", href: lien(e), repere: e.id === objectif ? "Objectif" : e.id === suivante ? "Prochaine" : null, estompe: voisins ? !voisins.has(e.id) : false, survoler, ligne: s.ligne, correspondance: metro.correspondances.has(e.id) } satisfies DonneesStation,
      };
    }),
  ];

  const edges: Edge[] = [
    ...metro.lignes.flatMap((l, i) => {
      const suite = [`ligne:${l.domaine}`, ...l.ids];
      return suite.slice(1).map((cible, k) => ({ id: `ligne-${i}-${k}`, source: suite[k], target: cible, type: "straight", className: `arete-ligne ligne-${i % LIGNES}`, focusable: false }));
    }),
    ...(survol
      ? etapes.flatMap((e) =>
          e.prerequis.filter((p) => (e.id === survol || p === survol) && metro.stations.has(p)).map((p) => ({ id: `pre-${p}->${e.id}`, source: p, target: e.id, type: "smoothstep", className: "arete-correspondance", zIndex: 3, focusable: false })),
        )
      : []),
  ];

  return (
    <div className="carte vue-metro" role="group" aria-label={`Plan de métro du chemin : une ligne par domaine, ${etapes.length} stations`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={TYPES_METRO}
        fitView
        fitViewOptions={{ nodes: nodes.filter((n) => n.type === "ligne" || n.position.x < 6 * METRO.pasX).map((n) => ({ id: n.id })), padding: 0.08, maxZoom: 0.9 }}
        minZoom={0.15}
        maxZoom={1.4}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnScroll
        zoomOnScroll={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={44} size={1} />
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
      <p className="carte-aide pastille">Une ligne par domaine · ◎ correspondance avec une autre ligne · survolez une station pour voir ses prérequis</p>
    </div>
  );
}

export function VueArbre(props: Commun) {
  return (
    <ReactFlowProvider>
      <Arbre {...props} />
    </ReactFlowProvider>
  );
}

export function VueMetro(props: Commun) {
  return (
    <ReactFlowProvider>
      <PlanMetro {...props} />
    </ReactFlowProvider>
  );
}
