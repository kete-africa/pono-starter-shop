# Constitution — Boutique en ligne

## I. Le cas d'abord
Une boutique vend sans erreur d'argent. Le prix vient toujours de la base, une commande n'est payée que lorsque Moneroo le confirme par webhook signé puis vérifié, et chaque paiement ne compte qu'une fois.

## II. Simple et lisible
Une page fait une chose. Pas de dépendance ajoutée sans besoin réel. TypeScript strict.

## III. Les textes au même endroit
Tout texte visible vit dans `src/content.ts`, en français d'abord.

## IV. Aucun secret dans le dépôt
Les clés sont des variables d'environnement. `.env` n'est jamais commité.

## V. Prouvé avant d'être poussé
`pnpm typecheck` et `pnpm build` passent ; la preview a été ouverte et regardée.

## VI. Accessible et rapide
Contraste suffisant, navigation au clavier, images avec un texte alternatif, rien de lourd sans
raison sur la première page.
