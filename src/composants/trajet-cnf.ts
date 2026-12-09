/**
 * Le trajet d'une fonction réseau cloud native (CNF), de la livraison de l'éditeur à la production.
 * Idée reprise de la piste « refonte CNF » (Codex, 2026-12-08). Textes en brouillon, à relire par l'auteur.
 */
export const ETAPES_CNF = [
  { id: "livraison", titre: "Livraison éditeur", court: "Éditeur", role: "Éditeur", texte: "Transmet les images conteneur, le chart Helm et les prérequis d’intégration." },
  { id: "registre", titre: "Registre d’images", court: "Registre", role: "Plateforme", texte: "Vérifie que la version attendue est disponible et que le cluster peut accéder au registre." },
  { id: "config", titre: "Configuration", court: "Chart + valeurs", role: "Intégration", texte: "Adapte les valeurs Helm au site, notamment les références d’images et la configuration réseau attendue." },
  { id: "integration", titre: "Cluster d’intégration", court: "Intégration", role: "Intégration et plateforme", texte: "Appliquent la configuration. Les nœuds récupèrent les images, puis les pods démarrent dans le cluster." },
  { id: "recette", titre: "Recette", court: "Recette", role: "Validation", texte: "Teste la fonction avec les autres composants du cœur 5G et consigne les écarts avant la décision de mise en service." },
  { id: "production", titre: "Production", court: "Production", role: "Exploitation", texte: "Supervise la fonction déployée et intervient selon les procédures de mise à jour et de retour arrière." },
] as const;

/** Position de chaque étape sur le plateau (x de gauche à droite, z d'arrière en avant). */
const POSITIONS: [number, number][] = [
  [0, -3],
  [-2.2, -1.2],
  [2.2, -1.2],
  [0, 0.6],
  [-1.8, 2.5],
  [1.8, 3.1],
];
/** Les flux entre étapes, dans l'ordre du trajet. */
const LIENS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
  [4, 5],
];

type Couleurs = { plateau: string; flanc: string; bloc: string; trait: string; actif: string; actifFlanc: string; texte: string; etiquette: string };

function couleurs(el: HTMLElement): Couleurs {
  const s = getComputedStyle(el);
  const v = (n: string) => s.getPropertyValue(n).trim();
  return {
    plateau: v("--terre-charbon"),
    flanc: v("--terre-nuit"),
    bloc: v("--terre-trait"),
    trait: v("--terre-brume"),
    actif: v("--terre-claire"),
    actifFlanc: v("--terre-cuite"),
    texte: v("--terre-nuit"),
    etiquette: v("--terre-papier"),
  };
}

/**
 * Dessine le plateau. `avance` va de 0 à 1 entre l'étape précédente et l'étape active :
 * un point parcourt alors le flux qui arrive sur l'étape active.
 */
export function dessinerTrajet(canvas: HTMLCanvasElement, actif: number, avance: number) {
  const ctx = canvas.getContext("2d");
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!ctx || !w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const c = couleurs(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const zoom = Math.min(w / 9, h / 8.6);
  const angle = -0.45;
  const p = (x: number, y: number, z: number): [number, number] => {
    const lat = x * Math.cos(angle) - z * Math.sin(angle);
    const prof = x * Math.sin(angle) + z * Math.cos(angle);
    return [w / 2 + lat * zoom, h * 0.47 + (prof * 0.55 - y) * zoom];
  };
  const forme = (pts: [number, number, number][], fond: string | null, bord?: string, epaisseur = 1) => {
    ctx.beginPath();
    pts.forEach((pt, i) => {
      const [x, y] = p(...pt);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    if (fond) {
      ctx.closePath();
      ctx.fillStyle = fond;
      ctx.fill();
    }
    if (bord) {
      ctx.lineWidth = epaisseur;
      ctx.strokeStyle = bord;
      ctx.stroke();
    }
  };
  const pave = (x: number, z: number, y: number, lx: number, lz: number, ep: number, dessus: string, cote: string) => {
    const [a, b, d1, d2, haut] = [x - lx / 2, x + lx / 2, z - lz / 2, z + lz / 2, y + ep];
    forme([[a, y, d2], [b, y, d2], [b, haut, d2], [a, haut, d2]], cote);
    forme([[a, y, d1], [a, y, d2], [a, haut, d2], [a, haut, d1]], cote);
    forme([[a, haut, d1], [b, haut, d1], [b, haut, d2], [a, haut, d2]], dessus);
  };

  pave(0, 0, -0.45, 6.6, 8.6, 0.4, c.plateau, c.flanc);

  LIENS.forEach(([a, b]) => {
    const [xa, za] = POSITIONS[a];
    const [xb, zb] = POSITIONS[b];
    const chemin = (t: number): [number, number, number] => [xa + (xb - xa) * t, 0.05 + Math.sin(Math.PI * t) * 0.25, za + (zb - za) * t];
    const parcouru = b <= actif;
    forme(Array.from({ length: 21 }, (_, i) => chemin(i / 20)), null, parcouru ? c.actif : c.trait, parcouru ? 2 : 1);
    if (b === actif && avance < 1) {
      const [x, y] = p(...chemin(avance));
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = c.actif;
      ctx.fill();
    }
  });

  const noms: [string, number, number, boolean][] = [];
  ETAPES_CNF.forEach((e, i) => {
    const [x, z] = POSITIONS[i];
    const atteint = i <= actif;
    const est = i === actif;
    pave(x, z, 0, 1.4, 0.95, 0.12, atteint ? c.actifFlanc : c.bloc, c.flanc);
    const etages = i === 1 || i === 3 || i === 5 ? 3 : 1;
    for (let k = 0; k < etages; k++) pave(x, z, 0.14 + k * 0.16, 0.95, 0.62, 0.13, est && k === etages - 1 ? c.actif : atteint ? c.actifFlanc : c.bloc, c.flanc);
    const [lx, ly] = p(x, 0.3 + etages * 0.16 + 0.3, z);
    noms.push([e.court, lx, ly, est]);
  });

  const taille = Math.max(10, Math.min(13, w * 0.026));
  noms.forEach(([texte, x, y, est]) => {
    ctx.font = `${est ? 700 : 600} ${taille}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const largeur = ctx.measureText(texte).width + 12;
    const milieu = Math.max(largeur / 2 + 2, Math.min(w - largeur / 2 - 2, x));
    ctx.fillStyle = est ? c.actif : c.etiquette;
    ctx.fillRect(milieu - largeur / 2, y - 9, largeur, 18);
    ctx.fillStyle = c.texte;
    ctx.fillText(texte, milieu, y);
  });
}
