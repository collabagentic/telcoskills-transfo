# TelcoSkills · le site simple

On coche ce qu'on veut faire le long de la NF journey ; le site donne les gestes concrets de chaque tâche, chacun avec sa documentation officielle. Roadmap : `../docs/roadmap-site-simple.md`.

## Principes (propres à ce site)

1. **Partir de ce que la personne veut faire**, pas de son métier.
2. **La NF journey est le fil** : les 9 phases de `../content/projet.json`, toujours dans cet ordre.
3. **Des gestes, pas de théorie** : 3 à 5 gestes par tâche, chacun avec une source officielle en https. La fiche du site existant n'est qu'un « Pour comprendre », en second.
4. **Neutralité** : aucun produit poussé dans un critère de choix. Un outil cité l'est comme exemple, à égalité avec les autres.
5. **Trois écrans** : Choisir, Mes tâches, Une tâche. Pas de carte, pas de cockpit, pas de compte.
6. **Rien d'inventé** : tout contenu neuf est `brouillon` jusqu'à relecture par l'auteur.

Vocabulaire à l'écran : **tâche**, **geste**, **phase**, **outil**.

## Contenu

Le site ne copie pas le contenu : il lit `../content/` au build (`lib/contenu.ts`) et le valide. Une tâche invalide (phase, compétence ou fiche inconnue, moins de 3 gestes, source hors https) fait échouer le build. Les jetons de design (`app/tokens.css`) sont une copie de ceux du site existant ; un test vérifie qu'ils restent identiques.

## Commandes (depuis `simple/`, npm et npx sont bloqués sur le poste de l'auteur)

```bash
node ../node_modules/next/dist/bin/next dev --webpack -p 3043
node ../node_modules/eslint/bin/eslint.js .
node ../node_modules/typescript/bin/tsc --noEmit
node ../node_modules/vitest/vitest.mjs run
node ../node_modules/next/dist/bin/next build --webpack
```

En local, les dépendances viennent de `../node_modules`. Sur Vercel, le projet `telcoskills-simple` a `simple` pour dossier racine et installe `package.json` d'ici.
