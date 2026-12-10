# Relecture critique des fiches NF avant la démo aux équipes NF

Date : 2026-12-10. Relecteur : Claude, à la demande de l'auteur. Rien n'a été modifié dans les fiches : ce rapport propose, l'auteur décide et pose seul le statut « relu ».

Fiches relues, dans l'ordre où un intégrateur les rencontre :
`interfaces-sbi`, `decouverte-nrf`, `ao-exigences-cnf`, `appliance-cnf`, `onboarding-cnf`.

## En une phrase

Les fiches sont justes sur ce qu'elles affirment. Elles pèchent surtout par ce qu'elles oublient, et ce sont exactement les objections qu'un intégrateur NF fera en séance.

## Le point transversal : l'« avant » saute l'étape NFV

Trois fiches comparent la CNF à un **équipement physique** :
- `appliance-cnf` : « appliance livrée par l'équipementier » ;
- `onboarding-cnf` : « réception d'un équipement » ;
- `ao-exigences-cnf` : « fournie sur serveur dédié ».

Or les équipes NF d'un grand opérateur ont, pour la plupart, déjà vécu la virtualisation : VNF sur OpenStack, descripteurs VNFD, orchestrateur MANO. Leur « avant » est souvent la VNF, pas la boîte. L'objection probable en séance : « on n'installe plus de boîtes depuis des années ».

**Proposition.** Garder la boîte comme point de départ, mais ajouter dans chaque fiche une puce « Si vous venez de la VNF » :
- ce qui change de la VNF à la CNF ;
- les descripteurs et l'orchestrateur remplacés par le chart, les valeurs et l'opérateur Kubernetes ;
- l'hyperviseur remplacé par le nœud partagé, avec les contraintes de placement.

## Fiche par fiche

### 1. `interfaces-sbi` : solide, deux compléments

Vérifié : HTTP/2, JSON et OpenAPI (TS 29.500), N2 en SCTP (TS 38.412), N3 en GTP-U, le support SCTP de Kubernetes. Rien à corriger.

À ajouter :
- **N4 dans le piège.** La liaison SMF–UPF est en PFCP sur UDP, pas en HTTP/2. Le diagramme montre N4, mais le piège ne cite que N2 et N3. Or c'est la troisième interface qu'un intégrateur ouvre dans un pare-feu ou une NetworkPolicy.
- **La sécurité des SBI.** Question probable : « et le TLS, l'OAuth2 ? ». Les SBI sont protégées par TLS, et l'autorisation passe par des jetons OAuth2 délivrés par la NRF (TS 33.501). Une puce dans « ce qui change » suffit, avec la source.

### 2. `decouverte-nrf` : l'« avant » est trop simple

Le résumé dit « en 4G, les voisins se configurent à la main ». Un expert du cœur relèvera qu'en 4G, la sélection des nœuds (MME, SGW, PGW) passe déjà par le DNS (S-NAPTR, 3GPP TS 29.303). Seuls les pairs Diameter et certains liens sont statiques.

**Proposition :**
- Reformuler l'avant : « Les voisins sont connus par configuration ou par le DNS de l'opérateur : la découverte existe, mais elle est figée et ne décrit pas les services. »
- Garder l'après tel quel.

À ajouter dans le piège ou dans l'épreuve :
- **Le battement de cœur.** Une fonction enregistrée doit envoyer régulièrement des heartbeats à la NRF. Sans eux, son profil passe à SUSPENDED et elle n'est plus proposée à la découverte (TS 29.510). C'est souvent la vraie cause d'une fonction « introuvable ».
- **La mise en cache.** Les consommateurs gardent les résultats de découverte pendant leur durée de validité. Une panne de la NRF ne coupe donc pas immédiatement ce qui marche déjà. C'est cohérent avec le piège actuel, à dire explicitement.

### 3. `ao-exigences-cnf` : chiffres vérifiés, mais mauvaise porte d'entrée

Chiffres vérifiés sur la source (enquête CNCF publiée le 2 août 2022, 77 répondants) :
- l'interopérabilité est bien la deuxième préoccupation, à 42,86 %, derrière le réseau (57,14 %) ;
- parmi les problèmes d'intégration, les CNI personnalisés sont bien à 57,14 % et les API/CRD incompatibles à 42,86 % (3e) ;
- le NAT par défaut, 2e à 52,38 %, n'est pas cité.

**Problème de rattachement, le plus gênant pour la démo.** La compétence « Exigences d'infrastructure d'une NF (réseaux, CPU, HugePages, SR-IOV) » ouvre **cette** fiche, qui parle d'appel d'offres. Un intégrateur qui clique sur « HugePages, SR-IOV » tombe sur une grille de notation de fournisseurs. Le sujet est en réalité traité par `onboarding-cnf`.

**Proposition :**
- rattacher `cnf-exigences` à `onboarding-cnf` en premier ;
- garder `ao-exigences-cnf` pour la compétence « Évaluation des fournisseurs ».

C'est une ligne dans chacun des deux fichiers JSON. Je peux la faire sur ton accord.

À dater : une enquête de 2022, c'est quatre ans. Dire à l'écran « enquête CNCF 2022 » est honnête ; un chiffre plus récent serait mieux.

### 4. `appliance-cnf` (Helm) : deux affirmations à nuancer

Vérifié : `helm upgrade` crée une révision, `helm rollback` revient à une révision, `helm template` n'installe rien.

À nuancer, car ce sont les deux objections les plus probables d'un intégrateur :

1. **« La configuration est dans values.yaml, plus dans une console. »** C'est vrai pour la configuration de **déploiement** : ressources, réseaux, images. La configuration **métier** (DNN, tranches, règles) passe encore souvent par NETCONF/YANG, une API ou l'EMS de l'éditeur. Proposition : « La configuration de déploiement est dans des fichiers de valeurs ; la configuration métier reste souvent dans l'API ou le gestionnaire de l'éditeur. »
2. **« helm rollback permet de revenir en arrière. »** Pas pour tout. Helm n'installe ni ne met à jour les CRD du dossier `crds/` lors d'un upgrade ou d'un rollback, et ne les supprime jamais (documentation Helm, « Limitations on CRDs »). Or beaucoup de CNF arrivent avec des opérateurs et leurs CRD. À ajouter au piège, avec la source `helm.sh/docs/topics/charts/#custom-resource-definitions-crds`.

Note : Helm 4 est sorti. La page sur les CRD signale qu'elle n'a pas encore été mise à jour pour Helm 4 ; la limite vaut au moins pour Helm 3.

### 5. `onboarding-cnf` : la meilleure fiche pour ce public, à compléter

C'est la fiche la plus proche du quotidien d'un intégrateur. Les sources (CNTI test catalog, bonnes pratiques Helm et Red Hat) sont les bonnes.

À ajouter, car l'auditoire emploiera ces mots :
- **Multus** pour les réseaux secondaires ;
- le **CPU Manager en politique statique** et le **Topology Manager** (NUMA) pour les « CPU dédiés » de l'exemple. Source : documentation Kubernetes, « Control CPU Management Policies on the Node » ;
- la mention que le CNTI test catalog s'appelait auparavant « CNF Test Suite » de la CNCF : certains le connaissent sous ce nom.

## Ordre de relecture conseillé (environ 1 h 30)

1. `onboarding-cnf`, avec le changement de rattachement de `cnf-exigences` (30 min).
2. `appliance-cnf` : les deux nuances (20 min).
3. `interfaces-sbi` : N4 et la sécurité (15 min).
4. `decouverte-nrf` : l'avant DNS et le battement de cœur (15 min).
5. La puce « Si vous venez de la VNF », d'abord dans `onboarding-cnf` et `appliance-cnf` (15 min).

Ne passe une fiche à « relu » qu'après l'avoir lue toi-même en entier. C'est la règle du site, et c'est ce qui donne du poids au mot « relu » devant des experts.
