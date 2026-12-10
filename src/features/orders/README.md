# Commandes

Passer commande, payer, suivre le statut.

- `domain.ts` : règles pures — nettoyer la saisie, chiffrer la commande depuis la base, dire si un
  paiement la règle (même devise, montant suffisant).
- `server.ts` : `checkout` (crée la commande, ouvre le paiement hébergé), `orderStatus`,
  `handlePaymentEvent` (webhook signé, paiement relu chez le fournisseur, payé une seule fois).
- Fournisseur : `src/platform/moneroo.ts`, jamais appelé ailleurs.
- Cas d'usage servis : « la cliente commande et paie », « la cliente voit si sa commande est payée ».
