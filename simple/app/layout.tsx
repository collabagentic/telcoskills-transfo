import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import "./theme-orange.css";
import { LienMesTaches } from "@/composants/LienMesTaches";
import { chargerContenu } from "@/lib/contenu";

const geist = Geist({ subsets: ["latin"], variable: "--police-texte", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--police-mono", display: "swap" });

export function generateMetadata(): Metadata {
  const { site } = chargerContenu();
  const nom = site.marque.join("");
  return {
    title: { default: site.titre, template: `%s · ${nom}` },
    description: site.description,
    openGraph: { siteName: nom, locale: "fr_FR", type: "website" },
    // Pas d'indexation tant que l'auteur n'a pas dit « on ouvre ».
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#f6f8fb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { statut, site } = chargerContenu();
  return (
    <html lang="fr" className={`${geist.variable} ${geistMono.variable}`} data-theme={site.theme}>
      <body>
        <a className="evitement" href="#contenu">
          Aller au contenu
        </a>
        <header className="entete">
          <div className="cadre entete-cadre">
            <Link className="marque" href="/">
              <span className="marque-signe" aria-hidden="true" />
              <span>
                {site.marque[0]}
                <span className="marque-accent">{site.marque[1]}</span>
              </span>
            </Link>
            <nav className="entete-nav" aria-label="Principale">
              {statut === "brouillon" ? <span className="etat">En relecture</span> : null}
              <Link className="entete-lien entete-choisir" href="/choisir">
                Choisir mes tâches
              </Link>
              <LienMesTaches />
            </nav>
          </div>
        </header>
        <main id="contenu" className="cadre">
          {children}
        </main>
        <footer className="pied">
          <div className="cadre">
            <p>
              Gratuit, sans compte, rien n'est envoyé : vos choix restent dans votre navigateur.
              {site.siteComplet ? (
                <>
                  {" "}
                  Pour aller plus loin, les fiches du <a href={site.siteComplet}>site TelcoSkills complet</a>.
                </>
              ) : null}
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
