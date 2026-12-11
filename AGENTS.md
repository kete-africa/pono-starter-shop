# Boutique en ligne — pour l'agent

Ce dépôt est parti du template Pono « Boutique en ligne ». Il suit la forme d'une app Pono (skill
`app-shape`). Lis d'abord :

1. `PRODUCT.md` — pour qui, et ce que l'application doit faire.
2. `.pono/plan.yaml` — le plan : phases, tâches, critères, dates. Travaille sur la tâche donnée.
3. `.specify/memory/constitution.md` — les règles du projet.
4. `src/features/<fonctionnalité>/README.md` — avant de toucher une fonctionnalité, lis le sien.
5. `DESIGN.md` — avant de toucher une page : l'univers, les jetons, les règles visuelles.
6. `src/content.ts` — **tous** les textes visibles sont là : on les change là, jamais en dur dans un
   composant.

Où va le code : une page dans `src/routes/` (mince, elle appelle une fonctionnalité) ; une règle dans
`src/features/<nom>/domain.ts` ; un appel serveur dans `src/features/<nom>/server.ts` ; un fournisseur
(paiement, e-mail) dans `src/platform/`.

Travaille par spec (Spec Kit) : `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`.

- Lancer : `pnpm dev` (port 3000). Vérifier : `pnpm check` (types, forme, design, build) avant de pousser.
- Aucune clé dans le code ni dans un commit : les clés de développement sont des variables posées
  par la personne dans la console Pono.
- Mise en ligne : par proposition sur `main`, selon la règle choisie dans Pono.
