# 001 — Boutique en ligne

## Ce qui existe
- Catalogue lu dans la base (`products`), page produit, panier gardé dans le navigateur.
- Commande : le serveur recalcule le total depuis la base, crée la commande, ouvre le paiement
  Moneroo (mobile money, carte) et y envoie l'acheteur.
- Webhook `/api/moneroo` : signature vérifiée, paiement relu chez Moneroo, commande marquée payée
  une seule fois (`payments.provider_id` unique).
- Suivi : `/commande/$id` dit où en est la commande.
- Back-office `/admin` : les commandes, protégé par `ADMIN_PASSWORD`.
- Migrations SQL dans `migrations/`, appliquées par `pnpm migrate`.

## Variables (console Pono, jamais dans le code)
`DATABASE_URL`, `MONEROO_SECRET_KEY`, `MONEROO_WEBHOOK_SECRET`, `ADMIN_PASSWORD`, `PUBLIC_URL`.

## À faire avec la personne
1. Ses produits : remplacer ceux de `migrations/002_products.sql`, ou les saisir dans le back-office
   (à construire : ajout et modification d'un produit).
2. Relier la base (Neon) et le paiement (Moneroo, clés sandbox) dans la console Pono.
3. Déclarer l'adresse du webhook chez Moneroo : `<adresse du site>/api/moneroo`.
4. Email de confirmation de commande (skill `emails`).

## Critères d'acceptation
- Un total modifié dans le navigateur ne change pas le montant payé.
- Un webhook non signé est refusé ; le même webhook reçu deux fois ne paie qu'une fois.
- L'acheteur voit l'état de sa commande après le paiement.
