# Le design de ce projet

> Les règles visuelles que tout agent suit avant de toucher une page. Les valeurs vivent dans
> `src/design/`, jamais dans un composant.

## L'univers

`src/design/world.css` choisit l'univers en une ligne. Changer d'univers, c'est changer cette ligne
(depuis Pono ou à la main) : le code des pages ne change pas.

| Univers     | L'idée                                                                    |
| ----------- | ------------------------------------------------------------------------- |
| `classique` | Sobre et lisible : fond clair, une couleur d'accent, angles doux.         |
| `nuancier`  | Chaque produit est une carte d'échantillon : sa couleur, sa référence.    |
| `vitrine`   | Une devanture : nom en lettres dorées sur bandeau vert, prix sur étiquette. |

Un nouvel univers est un nouveau fichier dans `src/design/worlds/`, qui définit les mêmes jetons.

## Les jetons

Chaque univers définit au moins : `--background`, `--surface`, `--text`, `--text-muted`, `--line`,
`--accent`, `--accent-text`. Un composant n'écrit jamais une couleur en dur : il lit un jeton.
Les noms sont ceux que tous les assistants connaissent ; garde-les.

## Les règles

1. **Une action principale par écran**, visible sans défiler (sur la boutique : « Ajouter au
   panier »).
2. **Une idée par section** ; pas de section qui a besoin de dix petits éléments pour s'expliquer.
3. **Deux polices au plus**, celles de l'univers ; **une couleur d'accent**, celle de l'univers.
4. **Pas de cartes par défaut** : une carte sert à un objet qu'on manipule (un produit, une
   commande), pas à décorer du texte.
5. **Les états s'écrivent en mots** (« Ajouté », « Payé », « En attente »), pas seulement en couleur.
6. **Pas de texte de remplissage** : chaque phrase dit quelque chose de vrai sur ce projet.
7. **Le texte reste lisible** : contraste d'au moins 4,5:1, focus clavier visible, pas de texte sur
   une image chargée.

## Les tests avant une pull request

- **La marque** : sans la navigation, le premier écran pourrait-il être celui d'un autre site ? Si
  oui, l'univers est trop timide.
- **Le premier écran** : on comprend ce que c'est et quoi faire en cinq secondes.
- **Le téléphone** : la page se lit à 390 px de large, sans défilement horizontal.
- `pnpm check` lance `scripts/check-design.mjs` : univers choisi présent, jetons complets,
  contrastes au-dessus de 4,5:1 dans chaque univers (sombre compris).
