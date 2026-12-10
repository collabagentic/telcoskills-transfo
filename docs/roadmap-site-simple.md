# Roadmap : le site simple, à côté de l'existant

Date : 2026-12-10. Statut : **proposition**, à valider par l'auteur avant le premier commit de code.

## L'intention, en une phrase

Une personne d'une équipe NF coche ce qu'elle veut faire. Le site lui rend, dans l'ordre de la NF journey, les gestes concrets de chaque tâche, chacun avec sa documentation officielle. Pas de théorie, pas de produit poussé.

## Les instructions de départ (retours de l'auteur, 10/12)

1. Premier retour de démo : « trop fouillis, trop complexe ».
2. On coche des tâches (« déployer un cluster OpenShift, automatiser le déploiement, superviser une NF… »). On construit un backlog dédié. Simple, efficace, pas de théorie.
3. La NF journey est le fil conducteur, de bout en bout.
4. Neutralité : aucun produit poussé. Le choix d'une distribution part de ce que supportent les éditeurs des NF.
5. Un nouveau site, à côté de l'existant, qui reste en ligne et intact.

## Ce que le site fait, et seulement ça

Trois écrans :

| Écran | Adresse | Ce qu'on y fait |
|---|---|---|
| **Choisir** | `/` | Les 9 phases de la NF journey, 2 ou 3 tâches par phase à cocher. Un bouton « Voir mes tâches ». |
| **Mes tâches** | `/mes-taches` | Les tâches cochées, dans l'ordre de la NF journey. Pour chaque tâche : titre, phase, 3 à 5 gestes numérotés avec leur source, une case « Fait ». |
| **Une tâche** | `/tache/[id]` | La même carte en grand, partageable par lien. Les outils qui servent, nommés à égalité. En bas, « Pour comprendre » : le lien vers la fiche du site existant. |

Ce qui n'y est pas :
- pas de métier en entrée ;
- pas de carte, d'arbre ni de métro ;
- pas de cockpit ni de projet fil rouge ;
- pas de compte ni de mesure d'audience ;
- pas d'animation obligatoire. Le paysage des outils animé du prototype devient une option de l'étape « Plus tard », s'il plaît en test.

## Les étapes

### Étape 1 · Décisions de départ (½ journée, l'auteur)

- Trancher les questions ouvertes en fin de document.
- Acter les contradictions avec `BACKLOG.md` §2, listées ci-dessous. Le nouveau site a ses propres principes, en tête de son README.

Fini quand : les réponses sont écrites dans ce document.

### Étape 2 · Le socle (1 jour)

- Nouveau dossier `simple/` dans le même dépôt : une application Next.js autonome, en génération statique, et un projet Vercel séparé (`telcoskills-simple`).
- Le nouveau site lit `content/taches.json`, `outils.json` et `projet.json` à la racine. Le contenu n'est pas copié, donc l'existant et le nouveau ne divergent pas.
- Reprise des jetons de design (`tokens.css`) et de la police : même famille visuelle, clair, accent bleu.
- Validation du contenu au build, avec le schéma et la règle des tâches déjà écrits.

Fini quand : une page vide se construit, se déploie en aperçu, et le build échoue si une tâche est invalide.

### Étape 3 · Les trois écrans (2 jours)

- Choisir, Mes tâches, Une tâche, repris du prototype `parcours-taches` et allégés.
- Stockage local `ts:taches`, déjà écrit.
- Mobile d'abord. Clavier et lecteur d'écran. Animations réduites respectées. Pas de défilement horizontal.
- Un lien « Signaler une erreur » sur chaque tâche, vers une issue GitHub préremplie.

Fini quand : les tests passent, et l'aperçu fonctionne sur mobile et sur ordinateur, captures à l'appui.

### Étape 4 · Le contenu, au niveau de la démo (2 à 3 jours, le plus gros chantier)

- **Vérifier chaque geste contre sa page.** Les 10 gestes les plus précis l'ont déjà été. Il reste 79 gestes, par lots de phases.
- **Relecture de la neutralité** sur les 23 tâches : texte, outils affichés, fiche liée. Aucun produit seul dans un critère de choix.
- **Compléter la NF journey** là où elle est mince. Par exemple : « Onboarder une NF d'un nouvel éditeur », « Gérer les certificats et secrets d'une NF », « Sauvegarder et restaurer ». Les ajouts sont à valider par l'auteur, avant rédaction.
- Relecture par deux personnes de l'équipe NF, sur trois tâches de bout en bout. Leurs remarques deviennent des corrections.

Fini quand : chaque geste a été confronté à sa source, et l'auteur passe les tâches relues au statut « relu ».

### Étape 5 · Test avec cinq personnes (1 journée, avec l'auteur)

- Une consigne : « Vous devez déployer et superviser une NF sur un nouveau cluster. Que faites-vous ? »
- On observe trois choses : le temps jusqu'au premier geste utile, les tâches cochées, et ce qui bloque.
- Critère de réussite : 4 personnes sur 5 trouvent leurs gestes en moins de 2 minutes, sans aide.

Fini quand : les résultats sont écrits et les corrections faites.

### Étape 6 · Mise en ligne (½ journée, avec accord explicite)

- Production du projet `telcoskills-simple`, en `noindex` au départ.
- Sur l'accueil de l'existant, un lien discret vers le nouveau site.
- Décision ensuite, sur la base du test, sur le sort de l'existant : le garder en référence, le rediriger ou le fusionner.

### Plus tard, seulement si le test le demande

- Le paysage des outils animé, entre Choisir et Mes tâches.
- Imprimer ou exporter ses tâches, par exemple en liste à coller dans un ticket.
- Une page par phase de la NF journey.

## Contradictions avec `BACKLOG.md` §2 (à acter, pas à rouvrir en silence)

| Principe de l'existant | Ce que fait le site simple | Pourquoi |
|---|---|---|
| §2.1 « On part de l'existant » : le métier comme seule porte d'entrée | On part de ce que la personne veut faire | Retour de démo : la porte d'entrée par le métier a paru trop complexe |
| §2.2 « 4 écrans » (accueil, bilan, plan, fiche) | 3 écrans, aucun bilan | Pas de diagnostic : on coche et on agit |
| §2.8 « parcours » et « landscape » interdits à l'écran | Ni l'un ni l'autre à l'écran : « Mes tâches », « Outils » | Conforme, à garder |
| §3 vocabulaire : métier, savoir-faire, transposition… | Nouveau vocabulaire : **tâche**, **geste**, **phase**, **outil** | Ces mots sont ceux de l'équipe NF |
| Anti-périmètre : « Sylva comme rubrique » | Conforme : aucun produit en rubrique | Neutralité renforcée |

## Ce qu'on reprend tel quel

- `content/taches.json` : 23 tâches et 89 gestes sourcés, dont toutes les adresses répondent.
- Le schéma, la règle de validation et les tests des tâches.
- `src/lib/taches.ts` (ordre NF journey, outils) et `src/lib/stockage-taches.ts`.
- Les jetons de design.

## Questions ouvertes (valeur par défaut appliquée si pas de réponse)

1. **Où vit le site ?** Par défaut : un dossier `simple/` dans le même dépôt, avec son propre projet Vercel. L'autre choix est un dépôt neuf, avec une copie du contenu.
2. **Les fiches « Pour comprendre » :** lien vers le site existant (par défaut) ou rien du tout ?
3. **Tâches à ajouter** : celles de l'étape 4, ou d'autres que l'équipe NF citerait ?
4. **Le nom** : « TelcoSkills » (par défaut), ou un nom à part ?
