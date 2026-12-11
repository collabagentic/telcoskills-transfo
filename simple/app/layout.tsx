import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { LienMesTaches } from "@/composants/LienMesTaches";
import { chargerContenu } from "@/lib/contenu";
import { SITE_EXISTANT } from "@/lib/vues";

const geist = Geist({ subsets: ["latin"], variable: "--police-texte", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--police-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "TelcoSkills · Les bons gestes pour déployer vos NF sur Kubernetes", template: "%s · TelcoSkills" },
  description: "Cochez ce que vous voulez faire le long de la NF journey : TelcoSkills vous donne les gestes concrets, chacun avec sa documentation officielle.",
  openGraph: { siteName: "TelcoSkills", locale: "fr_FR", type: "website" },
  // Pas d'indexation tant que l'auteur n'a pas dit « on ouvre ».
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f6f8fb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { statut } = chargerContenu();
  return (
    <html lang="fr" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <a className="evitement" href="#contenu">
          Aller au contenu
        </a>
        <header className="entete">
          <div className="cadre entete-cadre">
            <Link className="marque" href="/">
              <span className="marque-signe" aria-hidden="true" />
              <span>
                Telco<span className="marque-accent">Skills</span>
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
              Gratuit, sans compte, rien n'est envoyé : vos choix restent dans votre navigateur. Pour aller plus loin, les fiches du{" "}
              <a href={SITE_EXISTANT}>site TelcoSkills complet</a>.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
