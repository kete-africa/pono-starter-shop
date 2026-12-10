# Panier

Le panier vit dans le navigateur (localStorage) : produits et quantités, rien d'autre.

- `index.ts` : `useCart`, utilisé par l'accueil et la page panier.
- Cas d'usage servi : « la cliente ajoute des produits et ajuste les quantités ».
- Règle : le panier ne porte aucun prix qui compte ; la commande est recalculée par le serveur.
