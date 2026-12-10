import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { chargerContenu } from "@/lib/contenu";
import { SITE_EXISTANT } from "@/lib/vues";

const geist = Geist({ subsets: ["latin"], variable: "--police-texte", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--police-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "TelcoSkills · Que voulez-vous faire ?", template: "%s · TelcoSkills" },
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
        <div className="cadre">
          <header className="entete">
            <Link className="marque" href="/">
              Telco<span>Skills</span>
            </Link>
            {statut === "brouillon" ? <span className="etat">Contenu en relecture</span> : null}
          </header>
          <main id="contenu">{children}</main>
          <footer className="pied">
            <p>
              Gratuit, sans compte, rien n'est envoyé : vos choix restent dans votre navigateur. Pour aller plus loin, les fiches du{" "}
              <a href={SITE_EXISTANT}>site TelcoSkills complet</a>.
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
