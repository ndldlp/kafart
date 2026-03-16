export const TAILLES_EU = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'] as const
export type TailleEU = typeof TAILLES_EU[number]

export interface StockTaille {
  taille: TailleEU
  stock: number
}

export interface Gamme {
  id: string
  nom: string
  description?: string
  ordre: number
}

export interface Promo {
  prix_promo: number
  date_debut: string
  date_fin: string
  actif: boolean
}

export interface Produit {
  id: string
  nom: string
  description: string
  prix: number
  cout_unitaire: number
  promo?: Promo
  images: string[]
  categorie: string
  gamme_id: string
  couleur: string
  stocks: StockTaille[]
  actif: boolean
  mise_en_avant: boolean
  created: string
  updated: string
}

export function prixEffectif(produit: Produit): number {
  if (!produit.promo?.actif) return produit.prix
  const now = new Date()
  const debut = new Date(produit.promo.date_debut)
  const fin = new Date(produit.promo.date_fin + 'T23:59:59')
  if (now >= debut && now <= fin) return produit.promo.prix_promo
  return produit.prix
}

export function enPromo(produit: Produit): boolean {
  return prixEffectif(produit) < produit.prix
}

export function margeUnitaire(produit: Produit): number {
  return prixEffectif(produit) - produit.cout_unitaire
}

export function valorisationStock(produit: Produit): number {
  const totalStock = produit.stocks.reduce((s, t) => s + t.stock, 0)
  return totalStock * produit.cout_unitaire
}

export interface ItemPanier {
  produit: Produit
  taille: TailleEU
  quantite: number
}

export interface Commande {
  id: string
  client_email: string
  client_nom: string
  client_adresse?: string
  client_telephone?: string
  items: ItemPanier[]
  mode_livraison: 'retrait' | 'livraison'
  frais_livraison: number
  total_produits: number
  total_ttc: number
  stripe_session_id?: string
  stripe_payment_intent?: string
  statut: 'en_attente' | 'payee' | 'preparee' | 'expediee' | 'livree' | 'annulee'
  created: string
  updated: string
}

export interface ConfigBoutique {
  frais_livraison: number
  nom_boutique: string
  description: string
  email_contact: string
  telephone?: string
  adresse?: string
}
