# Boutique en ligne — pour l'agent

Ce dépôt est parti du template Pono « Boutique en ligne ». Lis d'abord :

1. `.specify/memory/constitution.md` — les règles du projet.
2. `.specify/specs/001-shop/spec.md` — ce que fait l'application, et ce qui reste à faire.
3. `src/content.ts` — **tous** les textes visibles sont là : on les change là, jamais en dur dans un
   composant.

Travaille par spec (Spec Kit) : `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`.

- Lancer : `pnpm dev` (port 3000). Vérifier : `pnpm typecheck` et `pnpm build` avant de pousser.
- Aucune clé dans le code ni dans un commit : les clés de développement sont des variables posées
  par la personne dans la console Pono.
- Mise en ligne : par proposition sur `main`, selon la règle choisie dans Pono.
