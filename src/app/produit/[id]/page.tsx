'use client'

import { use, useState } from 'react'
import Navbar from '@/components/Navbar'
import { PRODUITS_MOCK } from '@/lib/produits-mock'
import { TailleEU, prixEffectif, enPromo } from '@/lib/types'
import { ajouterAuPanier } from '@/lib/panier'
import Link from 'next/link'

export default function ProduitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const produit = PRODUITS_MOCK.find(p => p.id === id)
  const [taille, setTaille] = useState<TailleEU | null>(null)
  const [quantite, setQuantite] = useState(1)
  const [added, setAdded] = useState(false)
  const fraisLivraison = parseFloat(process.env.NEXT_PUBLIC_FRAIS_LIVRAISON || '5.90')

  if (!produit) {
    return (
      <>
        <Navbar />
        <div className="pt-32 text-center">
          <i className="fas fa-tshirt text-6xl text-stone-300 mb-4"></i>
          <p className="text-xl text-stone-500">Produit introuvable</p>
          <Link href="/" className="text-amber-600 underline mt-4 inline-block">Retour à la boutique</Link>
        </div>
      </>
    )
  }

  const totalStock = produit.stocks.reduce((s, t) => s + t.stock, 0)
  const stockTaille = taille ? produit.stocks.find(s => s.taille === taille)?.stock || 0 : 0
  const enRuptureTotale = totalStock === 0
  const isPromo = enPromo(produit)
  const pe = prixEffectif(produit)
  const remisePct = isPromo ? Math.round((1 - pe / produit.prix) * 100) : 0

  const handleAjouter = () => {
    if (!taille || stockTaille <= 0) return
    if (quantite > stockTaille) return
    ajouterAuPanier(produit, taille, quantite)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <>
      <Navbar />
      <div className="pt-28 pb-20 max-w-6xl mx-auto px-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-amber-600 mb-8 transition-colors">
          <i className="fas fa-arrow-left"></i>Retour à la boutique
        </Link>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Image */}
          <div className="aspect-square rounded-3xl bg-gradient-to-br from-stone-200 to-stone-300 flex items-center justify-center shadow-xl">
            <div className="text-center">
              <i className="fas fa-tshirt text-[120px] text-stone-400/50"></i>
              <p className="text-stone-400 mt-4 font-medium">{produit.couleur}</p>
            </div>
          </div>

          {/* Détails */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              {isPromo && (
                <span className="self-start px-3 py-1 bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded-full">
                  <i className="fas fa-tags mr-1"></i>-{remisePct}%
                </span>
              )}
              {produit.mise_en_avant && (
                <span className="self-start px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold uppercase tracking-wider rounded-full">
                  <i className="fas fa-heart mr-1"></i>Coup de cœur
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-stone-800">{produit.nom}</h1>
            <p className="text-stone-500 mt-4 leading-relaxed">{produit.description}</p>

            <div className="mt-8 space-y-2">
              {isPromo ? (
                <>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-black text-red-600">{pe.toFixed(2)} €</span>
                    <span className="text-xl text-stone-400 line-through">{produit.prix.toFixed(2)} €</span>
                    <span className="text-sm text-red-500 font-semibold">Promo</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-xl font-bold text-stone-600">{(pe + fraisLivraison).toFixed(2)} €</span>
                    <span className="text-sm text-stone-400">Livré chez vous (+{fraisLivraison.toFixed(2)} €)</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl font-black text-amber-600">{produit.prix.toFixed(2)} €</span>
                    <span className="text-sm text-stone-400">T-shirt seul</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-xl font-bold text-stone-600">{(produit.prix + fraisLivraison).toFixed(2)} €</span>
                    <span className="text-sm text-stone-400">Livré chez vous (+{fraisLivraison.toFixed(2)} €)</span>
                  </div>
                </>
              )}
            </div>

            {enRuptureTotale && (
              <div className="mt-8 flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-xl">
                <i className="fas fa-exclamation-triangle text-red-500"></i>
                <p className="text-sm font-semibold text-red-700">Ce produit est actuellement en rupture de stock dans toutes les tailles.</p>
              </div>
            )}

            {!enRuptureTotale && (
              <div className="mt-8">
                <label className="text-sm font-bold text-stone-700 uppercase tracking-wider">Taille européenne</label>
                <div className="flex flex-wrap gap-3 mt-3">
                  {produit.stocks.map(s => (
                    <button
                      key={s.taille}
                      disabled={s.stock === 0}
                      onClick={() => { setTaille(s.taille); setQuantite(1) }}
                      className={`relative w-14 h-14 rounded-xl font-bold text-sm transition-all ${
                        taille === s.taille
                          ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30 scale-110'
                          : s.stock === 0
                          ? 'bg-stone-100 text-stone-300 cursor-not-allowed line-through'
                          : 'bg-white text-stone-700 shadow-md hover:shadow-lg hover:scale-105 border border-stone-200'
                      }`}
                    >
                      {s.taille}
                      {s.stock > 0 && s.stock <= 3 && taille !== s.taille && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center">{s.stock}</span>
                      )}
                    </button>
                  ))}
                </div>
                {taille && (
                  <p className={`text-xs mt-2 ${stockTaille <= 3 ? 'text-amber-600 font-semibold' : 'text-stone-400'}`}>
                    {stockTaille <= 3 ? `⚠ Plus que ${stockTaille} en stock !` : `${stockTaille} en stock`}
                  </p>
                )}
              </div>
            )}

            {!enRuptureTotale && taille && stockTaille > 0 && (
              <div className="mt-6">
                <label className="text-sm font-bold text-stone-700 uppercase tracking-wider">Quantité</label>
                <div className="flex items-center gap-3 mt-3">
                  <button onClick={() => setQuantite(Math.max(1, quantite - 1))} className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 font-bold transition-colors">−</button>
                  <span className="text-xl font-bold w-10 text-center">{quantite}</span>
                  <button onClick={() => setQuantite(Math.min(stockTaille, quantite + 1))} className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 font-bold transition-colors">+</button>
                </div>
              </div>
            )}

            {!enRuptureTotale && (
              <button
                onClick={handleAjouter}
                disabled={!taille || stockTaille <= 0 || added}
                className={`mt-8 w-full py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-3 ${
                  added
                    ? 'bg-green-500 text-white'
                    : taille && stockTaille > 0
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-[1.02]'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                {added ? (
                  <><i className="fas fa-check"></i>Ajouté au panier !</>
                ) : taille && stockTaille > 0 ? (
                  <><i className="fas fa-shopping-bag"></i>Ajouter au panier — {(pe * quantite).toFixed(2)} €</>
                ) : (
                  <>Sélectionnez une taille</>
                )}
              </button>
            )}

            {!enRuptureTotale && taille && stockTaille > 0 && (
              <Link href="/panier" className="mt-4 text-center text-sm text-amber-600 hover:text-amber-700 font-medium">
                <i className="fas fa-arrow-right mr-1"></i>Voir mon panier
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
