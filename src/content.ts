/** Every visible text of the shop, in one place. */
export const shop = {
  name: 'Maison Kété',
  tagline: 'Artisanat d’Afrique de l’Ouest',
  description: 'Pagnes, sacs et soins faits main, payés en mobile money ou par carte.',
  nav: { catalogue: 'Boutique', cart: 'Panier' },
  catalogueTitle: 'Nos produits',
  add: 'Ajouter au panier',
  added: 'Ajouté',
  noDatabase: 'La boutique n’est pas encore reliée à sa base de données.',
  cart: {
    title: 'Votre panier',
    empty: 'Votre panier est vide.',
    total: 'Total',
    remove: 'Retirer',
    name: 'Nom complet',
    email: 'Email',
    phone: 'Téléphone (mobile money)',
    pay: 'Payer',
    paying: 'Ouverture du paiement…',
    invalid: 'Vérifiez votre nom et votre email.',
    noPayment: 'Le paiement n’est pas encore relié : revenez bientôt.',
    failed: 'Le paiement n’a pas pu s’ouvrir. Réessayez dans un instant.',
  },
  order: {
    title: 'Votre commande',
    pending: 'Paiement en attente de confirmation. Cette page se met à jour toute seule.',
    paid: 'Paiement reçu, merci ! Nous préparons votre commande.',
    shipped: 'Votre commande est en route.',
    cancelled: 'Commande annulée.',
    unknown: 'Commande introuvable.',
  },
  admin: {
    title: 'Commandes',
    password: 'Mot de passe',
    open: 'Ouvrir',
    refused: 'Mot de passe refusé.',
    date: 'Date',
    customer: 'Client',
    total: 'Total',
    status: 'État',
    none: 'Aucune commande.',
  },
  footer: '© Maison Kété',
};

export function price(amount: number, currency: string): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}
