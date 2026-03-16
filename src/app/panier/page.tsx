'use client'

import { useEffect, useState } from 'react'
import Navbar from '@/components/Navbar'
import { getPanier, majQuantite, retirerDuPanier, totalPanier, nbArticles } from '@/lib/panier'
import { PRODUITS_MOCK } from '@/lib/produits-mock'
import { ItemPanier, prixEffectif, enPromo } from '@/lib/types'
import Link from 'next/link'

export default function PanierPage() {
  const [items, setItems] = useState<ItemPanier[]>([])
  const [livraison, setLivraison] = useState<'retrait' | 'livraison'>('retrait')
  const fraisLivraison = parseFloat(process.env.NEXT_PUBLIC_FRAIS_LIVRAISON || '5.90')

  useEffect(() => {
    const update = () => setItems(getPanier())
    update()
    window.addEventListener('panier-update', update)
    return () => window.removeEventListener('panier-update', update)
  }, [])

  const total = totalPanier(items)
  const frais = livraison === 'livraison' ? fraisLivraison : 0
  const totalFinal = total + frais
  const count = nbArticles(items)

  const hasStockIssue = items.some(item => {
    const produitRef = PRODUITS_MOCK.find(p => p.id === item.produit.id)
    const stockDispo = produitRef?.stocks.find(s => s.taille === item.taille)?.stock ?? 0
    return item.quantite > stockDispo || stockDispo === 0
  })

  const handleCheckout = async () => {
    if (hasStockIssue) { alert('Certains articles de votre panier dépassent le stock disponible. Veuillez ajuster les quantités.'); return }
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, mode_livraison: livraison })
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else alert(data.error || 'Erreur lors de la création du paiement.')
  }

  return (
    <>
      <Navbar />
      <div className="pt-28 pb-20 max-w-4xl mx-auto px-6">
        <h1 className="text-3xl font-black text-stone-800 mb-8">
          <i className="fas fa-shopping-bag text-amber-500 mr-3"></i>
          Mon panier {count > 0 && <span className="text-stone-400 text-lg font-normal">({count} article{count > 1 ? 's' : ''})</span>}
        </h1>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <i className="fas fa-shopping-bag text-6xl text-stone-200 mb-6"></i>
            <p className="text-xl text-stone-400 mb-6">Votre panier est vide</p>
            <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-colors">
              <i className="fas fa-arrow-left"></i>Voir la collection
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, idx) => {
              const produitRef = PRODUITS_MOCK.find(p => p.id === item.produit.id)
              const stockDispo = produitRef?.stocks.find(s => s.taille === item.taille)?.stock ?? 0
              const depasseStock = item.quantite > stockDispo
              return (
                <div key={`${item.produit.id}-${item.taille}-${idx}`} className={`bg-white rounded-2xl shadow-md p-5 flex items-center gap-5 ${depasseStock ? 'ring-2 ring-red-400' : ''}`}>
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-stone-200 to-stone-300 flex items-center justify-center shrink-0">
                    <i className="fas fa-tshirt text-2xl text-stone-400/60"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-stone-800 truncate">{item.produit.nom}</h3>
                    <p className="text-sm text-stone-500">Taille {item.taille} — {item.produit.couleur}</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      {enPromo(item.produit) ? (
                        <>
                          <span className="text-red-600 font-bold">{prixEffectif(item.produit).toFixed(2)} €</span>
                          <span className="text-xs text-stone-400 line-through">{item.produit.prix.toFixed(2)} €</span>
                        </>
                      ) : (
                        <span className="text-amber-600 font-bold">{item.produit.prix.toFixed(2)} €</span>
                      )}
                    </div>
                    {depasseStock && (
                      <p className="text-xs text-red-600 font-semibold mt-1">
                        <i className="fas fa-exclamation-triangle mr-1"></i>
                        {stockDispo === 0 ? 'Rupture de stock' : `Seulement ${stockDispo} disponible(s)`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { majQuantite(item.produit.id, item.taille, item.quantite - 1); setItems(getPanier()) }} className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 font-bold text-sm">−</button>
                    <span className={`w-8 text-center font-bold ${depasseStock ? 'text-red-600' : ''}`}>{item.quantite}</span>
                    <button
                      onClick={() => { if (item.quantite < stockDispo) { majQuantite(item.produit.id, item.taille, item.quantite + 1); setItems(getPanier()) } }}
                      disabled={item.quantite >= stockDispo}
                      className={`w-8 h-8 rounded-lg font-bold text-sm ${item.quantite >= stockDispo ? 'bg-stone-50 text-stone-300 cursor-not-allowed' : 'bg-stone-100 hover:bg-stone-200'}`}
                    >+</button>
                  </div>
                  <span className="font-bold text-stone-800 w-20 text-right">{(prixEffectif(item.produit) * item.quantite).toFixed(2)} €</span>
                  <button onClick={() => { retirerDuPanier(item.produit.id, item.taille); setItems(getPanier()) }} className="text-red-400 hover:text-red-600 transition-colors">
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              )
            })}

            {/* Mode livraison */}
            <div className="bg-white rounded-2xl shadow-md p-6 mt-6">
              <h3 className="font-bold text-stone-700 mb-4"><i className="fas fa-truck mr-2 text-amber-500"></i>Mode de livraison</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setLivraison('retrait')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${livraison === 'retrait' ? 'border-amber-500 bg-amber-50' : 'border-stone-200 hover:border-stone-300'}`}
                >
                  <div className="flex items-center gap-3">
                    <i className={`fas fa-store text-xl ${livraison === 'retrait' ? 'text-amber-500' : 'text-stone-400'}`}></i>
                    <div>
                      <div className="font-bold text-stone-800">Retrait sur place</div>
                      <div className="text-sm text-stone-500">Gratuit</div>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => setLivraison('livraison')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${livraison === 'livraison' ? 'border-amber-500 bg-amber-50' : 'border-stone-200 hover:border-stone-300'}`}
                >
                  <div className="flex items-center gap-3">
                    <i className={`fas fa-truck text-xl ${livraison === 'livraison' ? 'text-amber-500' : 'text-stone-400'}`}></i>
                    <div>
                      <div className="font-bold text-stone-800">Livraison à domicile</div>
                      <div className="text-sm text-stone-500">+{fraisLivraison.toFixed(2)} €</div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Récap */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Sous-total ({count} article{count > 1 ? 's' : ''})</span>
                  <span className="font-semibold">{total.toFixed(2)} €</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Livraison</span>
                  <span className="font-semibold">{frais === 0 ? 'Gratuit' : `${frais.toFixed(2)} €`}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-black text-stone-800">
                  <span>Total</span>
                  <span className="text-amber-600">{totalFinal.toFixed(2)} €</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={hasStockIssue}
                className={`mt-6 w-full py-4 font-bold text-lg rounded-2xl transition-all flex items-center justify-center gap-3 ${
                  hasStockIssue
                    ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-[1.02]'
                }`}
              >
                {hasStockIssue ? (
                  <><i className="fas fa-exclamation-triangle"></i>Stock insuffisant — Ajustez votre panier</>
                ) : (
                  <><i className="fas fa-lock"></i>Payer {totalFinal.toFixed(2)} € par carte</>
                )}
              </button>
              <p className="text-center text-xs text-stone-400 mt-3">
                <i className="fas fa-shield-alt mr-1"></i>Paiement sécurisé par Stripe
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
