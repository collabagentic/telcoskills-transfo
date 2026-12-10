# Vérification des gestes contre leurs sources (2026-12-10)

Chaque geste de `content/taches.json` a été confronté au texte de la page qu'il cite.

## Méthode

1. Lecture de chaque page source par quatre agents de lecture web, avec une consigne stricte. Verdicts possibles : appuyé, partiellement appuyé, non trouvé, invérifiable. La mémoire ne vaut pas preuve.
2. Les normes 3GPP citées pointaient vers des répertoires de fichiers (`3gpp.org/ftp`), illisibles. Elles ont été remplacées par les PDF ETSI correspondants, cherchés dans le texte extrait :
   - TS 38.412 : « SCTP … shall be supported as the transport layer of NG-C signalling bearer » ;
   - TS 29.244 : pile PFCP / UDP / IP sur N4 (figure 4.1-1) ;
   - TS 29.510 : « The Nnrf_NFManagement service allows an NF … to register, update or deregister its profile in the NRF » ;
   - TS 23.501 : clauses 4.2.2 *Network Functions and entities* et 4.2.7 *Reference points* ;
   - TS 28.554 : clause 6.2.3 *Registration success rate of one single network slice*.
3. Les pages UERANSIM (Configuration, Usage) et la page de mise à jour kubeadm ont été lues à part.

## Résultat

- 89 gestes avant, 89 après : un geste supprimé (le croisement des réponses des éditeurs, sans source), un ajouté (le playbook par alerte, appuyé par le SRE Workbook).
- 50 gestes resserrés pour ne dire que ce que la source dit. Exemples :
  - « chaque incident » devient « tout incident significatif » ;
  - « durcir partout en restricted » devient « viser restricted, au prix de certaines compatibilités » ;
  - « CNTI test catalog » devient « CNTi Test Suite », le nom employé sur la page.
- 10 sources remplacées par une page plus précise : PDF ETSI, guide Wireshark, wiki UERANSIM, Argo CD, valeurs Helm, kubeadm.
- Les 68 adresses citées répondent (statut 200).

## Neutralité (les 23 tâches relues)

- **Choisir la distribution** : aucun produit. Le premier geste part des éditeurs de NF et s'appuie sur la micro-enquête CNCF 2022 : l'interopérabilité y est la 2e préoccupation des opérateurs.
- **Formuler les exigences de service** : la tâche n'affiche plus un seul cœur 5G (OpenAirInterface) comme outil. La compétence d'architecture 5G a été retirée de la tâche.
- **Concevoir le CaaS** et **Concevoir les réseaux** : plus de produit nommé dans un choix de conception. On parle de cluster « hub » au lieu d'Open Cluster Management, et d'annonce BGP au lieu de MetalLB. Les outils restent listés à égalité.
- **Mettre à jour la plateforme** : gestes génériques Kubernetes (une version mineure à la fois, ordre des composants). OpenShift n'apparaît plus.
- Seule la tâche « Déployer un cluster OpenShift » nomme une distribution : c'est son objet.
- Un test du site simple garde ces deux règles : aucune distribution hors de la tâche qui la nomme, aucune source en répertoire 3GPP.

## Trois tâches ajoutées (même jour)

Chaque geste a été vérifié dans le texte de sa page avant d'être écrit.

- **Onboarder une NF d'un nouvel éditeur** (intégration). Sources : CNTi Test Suite, ResourceQuota, Pod Security Standards, Harbor.
- **Gérer les certificats et les secrets d'une NF** (intégration). Sources : cert-manager, OpenBao, bonnes pratiques des secrets Kubernetes.
  - Pas de geste sur le TLS entre NF : la norme 3GPP TS 33.501 n'a pas pu être téléchargée et lue.
  - La compétence « sécurité du SBA » n'est pas rattachée, pour ne pas afficher Istio comme seul maillage de services.
- **Sauvegarder et restaurer la plateforme et les NF** (exploitation). Sources : etcd (Kubernetes), Velero, VolumeSnapshot, Google SRE (*Data Integrity*).

On compte maintenant 26 tâches et 101 gestes (« Mettre à jour la plateforme » en a gagné un pendant la relecture de neutralité). Les 76 adresses répondent.

## Ce qui reste

- Les verdicts « appuyé » sur certaines pages longues de kubernetes.io reposent sur un résumé de l'outil de lecture, pas sur le texte intégral. Une relecture humaine sur ces pages reste utile.
- La relecture par deux personnes de l'équipe NF, et le passage au statut « relu » par l'auteur.
