# Déroulé de la démo aux équipes NF

Durée : 15 minutes de démo, puis 15 minutes d'échange. Site : https://telcoskills-transfo.vercel.app

## La veille

- [ ] Relire au moins `onboarding-cnf` et `appliance-cnf` (voir `relecture-fiches-nf.md`) et les passer à « relu ».
- [ ] Décider du rattachement de « Exigences d'infrastructure d'une NF » : sans correction, ce lien ouvre la fiche d'appel d'offres.
- [ ] Relire les six textes du trajet CNF (`src/composants/trajet-cnf.ts`), encore en brouillon.
- [ ] Tester l'adresse depuis le réseau Orange et le poste de démo : proxy, filtrage de vercel.app.
- [ ] Prévoir une solution de secours si le réseau bloque : partage d'écran depuis un autre réseau, ou captures.

## Juste avant

- Ouvrir le site **en navigation privée**. Sans cela, l'accueil renvoie directement au cockpit si des réponses sont déjà enregistrées.
- Zoom du navigateur à 110 % pour le partage d'écran.
- Préparer un deuxième onglet déjà ouvert sur la fiche `onboarding-cnf`, en cas d'imprévu.

## Le fil, en quatre temps

### 1. L'accueil et le trajet (2 min)

- Laisser jouer le trajet animé sans parler : six étapes, de l'éditeur à la production.
- Puis : « C'est votre métier. Le site part de là, pas d'un programme de cours. »
- Dans « Sur le terrain », cliquer sur **Cluster d'intégration** pour montrer qui fait quoi.

### 2. Trois questions, puis une action (3 min)

Cliquer sur « Trouver mon parcours », puis répondre :
1. **Intégration et validation**
2. **J'ai déjà déployé des applications** : c'est le profil réaliste de l'auditoire, et il fait remonter les étapes propres aux NF.
3. **Intégrer et livrer des fonctions réseau**

L'écran suivant donne une seule action : « Lire un appel d'interface de service. »
À dire : « Pas une liste de 50 cours : une première chose à savoir faire, et pourquoi celle-ci. »

### 3. Le chemin complet (4 min)

- Cliquer sur « Voir tout mon chemin ».
- Le chiffre « déjà acquises grâce à votre métier » : le site ne fait pas repartir de zéro.
- Vue **Métro** : une ligne par domaine. Survoler une station du cœur 5G montre ses prérequis sur d'autres lignes.
- Vue **Arbre** si la question de la structure vient.
- Rester dans les domaines « Cœur 5G » et « Kubernetes » : les lignes de droite se remplissent plus loin, faire défiler vers la droite si on le demande.

### 4. Une fiche NF ouverte en entier (5 min)

Ouvrir `onboarding-cnf`, c'est-à-dire « Onboarding d'une CNF et matrice d'exigences ». Elle est la plus proche de leur quotidien.

- **Partir de l'existant** : ce qui reste vrai (le dossier d'intégration, la recette).
- **Voir ce qui change** : le chart et ses valeurs disent ce que la CNF demande ; la matrice d'exigences.
- **Le piège** : découvrir les exigences le jour de l'installation (privilèges, hugepages, SR-IOV).
- **Pratiquer** : faire raisonner la salle sur le cas avant de dévoiler la réponse.

Terminer sur le lien « Relire cette fiche » : c'est là qu'ils entrent en jeu.

## Le message de fin (1 min)

« Le site est gratuit, sans compte, rien à vendre. Les fiches sont des brouillons sourcés que je relis au fil de l'eau. Ce qu'il me manque, ce sont des experts NF pour les corriger : c'est ce que je viens vous demander. »

Demander concrètement :
- deux ou trois volontaires pour relire une fiche chacun ;
- une fiche qui manque, sur un vrai problème d'intégration qu'ils ont eu.

Recueillir les retours de vive voix ou par Teams : le bouton de contribution suppose un compte GitHub, que beaucoup n'auront pas sur leur poste.

## Questions probables et réponses

| Question | Réponse courte |
|---|---|
| « On ne fait plus d'appliances, on vient de la VNF. » | « Juste : les fiches partent encore trop de la boîte. La marche VNF vers CNF est la prochaine chose à écrire, et vous êtes les mieux placés pour la relire. » |
| « La config d'une NF n'est pas dans values.yaml. » | « Exact pour la configuration métier : values.yaml porte le déploiement, la configuration métier passe encore souvent par NETCONF/YANG ou l'EMS de l'éditeur. » (à corriger dans `appliance-cnf` avant la démo si possible) |
| « helm rollback ne gère pas les CRD. » | « Juste : Helm ne met jamais à jour ni ne supprime les CRD de `crds/`. C'est une limite documentée de Helm. » |
| « En 4G on avait déjà le DNS pour la sélection. » | « Oui, S-NAPTR. La NRF ajoute la description des services et le battement de cœur. » |
| « Qui a écrit ça ? Une IA ? » | « Des brouillons assistés par IA, chaque affirmation sourcée, que je relis moi-même. C'est indiqué sur chaque fiche. C'est pour ça que j'ai besoin de vous. » |
| « Ça remplace la formation interne ? » | « Non : c'est une porte d'entrée qui dit par où commencer, puis renvoie vers les cours et la documentation officielle. » |
| « Et les données ? » | « Rien ne quitte votre navigateur : pas de compte, pas de cookie, pas de mesure d'audience. » |

## Ce qu'il ne faut pas montrer

- La vue Carte avec le chemin complet : 58 étapes en petits blocs, c'est illisible en partage d'écran.
- La section « Projet de livre blanc » en bas de l'accueil : elle parle de changer de fournisseur, sujet sensible devant des équipes qui travaillent avec ces fournisseurs.
