import type { NextConfig } from "next";

// Export statique : tout le contenu est lu au build, aucun serveur (BACKLOG.md §2, principe 7).
// CHEMIN_BASE : le site vit sous un sous-chemin, comme une page de projet GitLab Pages (/nom-du-projet) ;
// chaque page est alors un dossier avec son index.html, que n'importe quel hébergeur statique sert.
const cheminBase = process.env.CHEMIN_BASE?.replace(/\/$/, "") || undefined;

const config: NextConfig = {
  output: "export",
  reactStrictMode: true,
  basePath: cheminBase,
  trailingSlash: Boolean(cheminBase),
};

export default config;
