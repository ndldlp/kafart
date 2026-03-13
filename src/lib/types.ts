export const TAILLES_EU = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'] as const
export type TailleEU = typeof TAILLES_EU[number]

export interface StockTaille {
  taille: TailleEU
  stock: number
}

export interface Produit {
  id: string
  nom: string
  description: string
  prix: number
  images: string[]
  categorie: string
  couleur: string
  stocks: StockTaille[]
  actif: boolean
  mise_en_avant: boolean
  created: string
  updated: string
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
