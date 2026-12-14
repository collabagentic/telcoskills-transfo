import type { NextConfig } from "next";

// Export statique : le contenu (../content, ou le dossier de CONTENU) est lu et validé au build, aucun serveur.
// CHEMIN_BASE : le site vit sous un sous-chemin, comme une page de projet GitLab Pages (/nom-du-projet).
// Dans ce cas, chaque page est un dossier avec son index.html : n'importe quel hébergeur statique la sert.
const cheminBase = process.env.CHEMIN_BASE?.replace(/\/$/, "") || undefined;

const config: NextConfig = {
  output: "export",
  reactStrictMode: true,
  basePath: cheminBase,
  trailingSlash: Boolean(cheminBase),
};

export default config;
