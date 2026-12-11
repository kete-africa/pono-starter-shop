# Catalogue

Les produits en vente : nom, description, prix, image. Seuls les produits actifs sont montrés.

- `server.ts` : `listProducts`, lu par la page d'accueil et le panier.
- Cas d'usage servi : « la cliente voit les produits et leurs prix ».
- Règle : le prix affiché vient de la base ; il n'est jamais recalculé dans le navigateur.
