# Cadrage : le parcours par tâches, le long de la NF journey

Date : 2026-12-10. Statut : **prototype sur la branche `parcours-taches`**, pas en production. Décision de l'auteur à prendre avant toute mise en production ; si elle est prise, `BACKLOG.md` §13 est révisé en conséquence.

## Pourquoi

Le premier retour de la démo est le même que celui qui a arrêté la v4 : « trop fouillis, trop complexe ».
Le parcours actuel part du métier (trois questions) puis montre 54 à 79 étapes et quatre vues. Il demande à la personne de lire un programme.

L'idée de l'auteur : partir de **ce que la personne veut faire**, cocher des tâches concrètes, et lui construire un parcours dédié, simple, sans théorie.

## Le fil conducteur : la NF journey

Les neuf phases du projet existant (`content/projet.json`) forment le fil, de bout en bout :
Cadrage → Design (HLD) → Dimensionnement (LLD) → Construction de la plateforme → Intégration des NF → Tests → Recette → Mise en production → Exploitation.

Chaque écran du parcours montre ce fil, pour que la personne voie où se situent ses tâches.

## Les trois écrans

1. **« Que voulez-vous faire ? »**
   - Les neuf phases, chacune avec deux ou trois tâches à cocher, à l'infinitif : « Déployer un cluster OpenShift », « Automatiser le déploiement », « Superviser une NF »…
   - 23 tâches au total, tirées des activités du projet et reformulées en gestes.
2. **Le paysage des outils.**
   - Les 57 outils du paysage (`content/outils.json`) apparaissent par catégorie.
   - Ceux qui servent aux tâches cochées s'allument, les autres s'effacent.
   - L'animation dure environ trois secondes. On peut la passer, et elle ne joue pas si les animations sont réduites.
3. **Le parcours dédié.**
   - Les tâches cochées, rangées dans l'ordre de la NF journey.
   - Chaque tâche donne ses outils, la fiche « Comment faire », et au plus trois prérequis « À savoir avant », seulement s'ils ne sont pas déjà couverts.
   - Une case « Fait » par tâche.

## Ce qui ne change pas

- Les fiches, les compétences, les outils et le projet : aucun contenu n'est modifié. Les tâches pointent vers eux.
- Pas de compte, pas de mesure d'audience, le stockage reste local (nouvelle clé `ts:taches`).
- L'ancien parcours (questions, cockpit) reste accessible par son adresse, le temps de comparer.

## Ce qui est neuf, et donc en brouillon

- `content/taches.json` : la liste des tâches, leur phase et leurs compétences.
- **Les gestes (rédigés le 2026-12-10) :** trois à cinq par tâche, 89 en tout. Chacun cite une documentation officielle (Kubernetes, OKD, Helm, 3GPP, Prometheus, Google SRE…).
  - Les 65 adresses citées répondent.
  - Les gestes les plus précis, ceux qui nomment une commande, un objet ou un chiffre, ont été confrontés au texte de leur page ; six ont été resserrés.
- À l'écran, les gestes sont le « Comment faire ». La fiche devient « Pour comprendre », en second.

## Limites connues du prototype

- Certaines tâches n'ont pas encore de fiche dédiée. Elles renvoient alors à la page de la compétence.
- La liste des tâches est un premier jet, à relire par l'auteur et, idéalement, par deux personnes de l'équipe NF.
