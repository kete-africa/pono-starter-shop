---
version: alpha
name: Classique
description: >-
  Le point de départ des starters Pono, sobre et lisible. À remplacer par la direction du projet
  (skill design-direction) dès que le brief est connu.
colors:
  primary: "#b4532a"
  on-primary: "#ffffff"
  light:
    background: "#fbfaf7"
    surface: "#ffffff"
    text: "#1c1b19"
    text-muted: "#5b5850"
    line: "#e7e3da"
  dark:
    primary: "#e0855a"
    on-primary: "#151412"
    background: "#151412"
    surface: "#1d1c19"
    text: "#f1eee8"
    text-muted: "#a9a59c"
    line: "#2e2c28"
typography:
  headline-display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-md:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.3
  body-lg:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  label-md:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
rounded:
  none: 0px
  sm: 10px
  md: 14px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px
  gutter: 20px
  content: 1080px
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
components:
  page:
    backgroundColor: "{colors.light.background}"
    textColor: "{colors.light.text}"
    typography: "{typography.body-md}"
  page-muted:
    backgroundColor: "{colors.light.background}"
    textColor: "{colors.light.text-muted}"
  card:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.text}"
    rounded: "{rounded.md}"
    padding: 22px
  divider:
    backgroundColor: "{colors.light.line}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 12px
  page-dark:
    backgroundColor: "{colors.dark.background}"
    textColor: "{colors.dark.text}"
  page-dark-muted:
    backgroundColor: "{colors.dark.background}"
    textColor: "{colors.dark.text-muted}"
  card-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
  divider-dark:
    backgroundColor: "{colors.dark.line}"
  button-primary-dark:
    backgroundColor: "{colors.dark.primary}"
    textColor: "{colors.dark.on-primary}"
---

# Le design de ce projet

> Le format est celui de Google (DESIGN.md) : les jetons en tête sont la source unique des
> couleurs, polices, arrondis et espacements ; le texte dit comment s'en servir. `src/design/tokens.css`
> en est généré à chaque lancement (`pnpm dev`, `pnpm build`) : on ne l'écrit jamais à la main.

## Overview

Un point de départ sobre : fond clair et chaud, une seule couleur d'action, angles doux. Il ne dit
encore rien du projet. La première tâche de design est de le remplacer par la direction du
projet, tirée du brief : son sujet, ses gens, sa matière (skill `design-direction`).

## Colors

- **Terre cuite (`primary`)** : la seule couleur d'action. Bouton principal, lien actif, rien
  d'autre.
- **Papier (`background`)** et **blanc (`surface`)** : le fond et les objets qu'on manipule.
- **Encre (`text`)** et **gris chaud (`text-muted`)** : le texte et les informations secondaires.
- **Trait (`line`)** : les séparations, jamais du texte.
- Le mode sombre reprend les mêmes rôles (groupe `dark`).

## Typography

Les polices du système : rapides, lisibles, neutres. Une direction de projet choisit une police de
titre qui a du caractère et une police de texte sobre, deux familles au plus.

## Layout

Une colonne de 1080 px au plus, une marge de 20 px sur téléphone. Une idée par section, une action
principale par écran, visible sans défiler.

## Elevation & Depth

Pas d'ombres : la profondeur vient du fond (papier) et des objets posés dessus (blanc, trait fin).

## Shapes

Angles doux (14 px) sur les objets, boutons en pilule.

## Motion & Micro-interaction

Discret : un changement d'état répond en 120 ms. Rien ne bouge pour décorer. Respecter
`prefers-reduced-motion`.

## Voice & Content Strategy

- **Ton** : direct, concret, chaleureux. Pas de superlatifs ni de promesses.
- **Majuscules** : seulement en début de phrase, partout (titres, boutons, menus).
- **Boutons** : un verbe qui dit le résultat (« Ajouter au panier », « Payer »), jamais « OK ».
- **États** : écrits en mots (« Ajouté », « Payé », « En attente »), pas seulement en couleur.
- **Que du vrai** : pas de texte de remplissage, pas de chiffre ni d'avis inventés.

## Components

- **Bouton principal** (`button-primary`) : un par écran.
- **Carte** (`card`) : pour un objet qu'on manipule (un produit, une commande), jamais pour
  décorer du texte.
- **Page** (`page`, `page-muted`) : le texte sur le fond.

## Do's and Don'ts

- Do : une seule couleur d'accent, deux polices au plus, un bouton principal par écran.
- Do : un contraste d'au moins 4,5:1, un focus clavier visible, une page lisible à 390 px.
- Do : de vraies images du sujet (voir Images), avec un texte alternatif.
- Don't : des cartes partout, des numéros 01 / 02 / 03 sur ce qui n'est pas une suite.
- Don't : Inter, Roboto, Arial ou Space Grotesk comme choix par défaut.
- Don't : une couleur écrite dans un composant : on lit un jeton (`var(--accent)`).

## Images

1. D'abord les photos de la personne (ses produits, son lieu, son équipe).
2. Sinon une banque de photos libres, en notant la source et la licence dans
   `public/images/CREDITS.md`.
3. Jamais une image qui fait croire à un produit, un lieu ou une personne qui n'existe pas.

## Tests before a pull request

- **La marque** : sans le logo, le premier écran pourrait-il être celui d'un autre site ?
- **L'image** : l'image principale montre-t-elle le vrai sujet, pas une décoration ?
- **La hiérarchie** : on comprend ce que c'est et quoi faire en cinq secondes.
- **Le téléphone** : lisible à 390 px, sans défilement horizontal.
- `pnpm check` lance `scripts/check-design.mjs` : le contrôle officiel de Google, plus les règles
  de Pono (jetons complets, contrastes clair et sombre, deux polices au plus).
