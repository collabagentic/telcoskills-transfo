import type { NextConfig } from "next";

// Export statique : le contenu (../content) est lu et validé au build, aucun serveur.
const config: NextConfig = {
  output: "export",
  reactStrictMode: true,
};

export default config;
