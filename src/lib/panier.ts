'use client'

import { ItemPanier, Produit, TailleEU, prixEffectif } from './types'

const STORAGE_KEY = 'kafart-panier'

export function getPanier(): ItemPanier[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function setPanier(items: ItemPanier[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event('panier-update'))
}

export function ajouterAuPanier(produit: Produit, taille: TailleEU, quantite = 1): boolean {
  const stockDispo = produit.stocks.find(s => s.taille === taille)?.stock ?? 0
  if (stockDispo <= 0) return false

  const items = getPanier()
  const idx = items.findIndex(i => i.produit.id === produit.id && i.taille === taille)
  const qteActuelle = idx >= 0 ? items[idx].quantite : 0
  const qteDemandee = qteActuelle + quantite

  if (qteDemandee > stockDispo) return false

  if (idx >= 0) {
    items[idx].quantite = qteDemandee
  } else {
    items.push({ produit, taille, quantite })
  }
  setPanier(items)
  return true
}

export function retirerDuPanier(produitId: string, taille: TailleEU) {
  const items = getPanier().filter(i => !(i.produit.id === produitId && i.taille === taille))
  setPanier(items)
}

export function majQuantite(produitId: string, taille: TailleEU, quantite: number) {
  const items = getPanier()
  const idx = items.findIndex(i => i.produit.id === produitId && i.taille === taille)
  if (idx >= 0) {
    if (quantite <= 0) items.splice(idx, 1)
    else items[idx].quantite = quantite
  }
  setPanier(items)
}

export function viderPanier() {
  setPanier([])
}

export function totalPanier(items: ItemPanier[]): number {
  return items.reduce((t, i) => t + prixEffectif(i.produit) * i.quantite, 0)
}

export function nbArticles(items: ItemPanier[]): number {
  return items.reduce((t, i) => t + i.quantite, 0)
}
