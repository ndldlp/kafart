'use client'

import Link from 'next/link'
import { Produit, prixEffectif, enPromo } from '@/lib/types'

export default function ProductCard({ produit }: { produit: Produit }) {
  const totalStock = produit.stocks.reduce((s, t) => s + t.stock, 0)
  const taillesDisponibles = produit.stocks.filter(s => s.stock > 0).map(s => s.taille)
  const enRupture = totalStock === 0
  const isPromo = enPromo(produit)
  const pe = prixEffectif(produit)
  const remisePct = isPromo ? Math.round((1 - pe / produit.prix) * 100) : 0

  return (
    <div className={`group block ${enRupture ? 'pointer-events-none opacity-50' : ''}`}>
      <Link href={enRupture ? '#' : `/produit/${produit.id}`} className="block" tabIndex={enRupture ? -1 : undefined}>
        <div className="relative overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-2xl transition-all duration-500 group-hover:-translate-y-1">
          <div className="aspect-square bg-gradient-to-br from-stone-200 to-stone-300 relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <i className="fas fa-tshirt text-6xl text-stone-400/60 group-hover:scale-110 transition-transform duration-500"></i>
                <p className="text-xs text-stone-400 mt-2 font-medium">{produit.couleur}</p>
              </div>
            </div>
            {isPromo && !enRupture && (
              <div className="absolute top-3 left-3 px-3 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
                -{remisePct}%
              </div>
            )}
            {produit.mise_en_avant && !enRupture && !isPromo && (
              <div className="absolute top-3 left-3 px-3 py-1 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
                Coup de cœur
              </div>
            )}
            {enRupture && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="px-4 py-2 bg-red-600 text-white text-sm font-bold uppercase tracking-wider rounded-full shadow-lg">Rupture de stock</span>
              </div>
            )}
            {!enRupture && totalStock <= 5 && (
              <div className="absolute top-3 right-3 px-3 py-1 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
                Dernières pièces
              </div>
            )}
          </div>

          <div className="p-5">
            <h3 className="font-bold text-lg text-stone-800 group-hover:text-amber-600 transition-colors">{produit.nom}</h3>
            <p className="text-sm text-stone-500 mt-1 line-clamp-2">{produit.description}</p>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-baseline gap-2">
                {isPromo ? (
                  <>
                    <span className="text-2xl font-black text-red-600">{pe.toFixed(2)} €</span>
                    <span className="text-sm text-stone-400 line-through">{produit.prix.toFixed(2)} €</span>
                  </>
                ) : (
                  <span className="text-2xl font-black text-amber-600">{produit.prix.toFixed(2)} €</span>
                )}
              </div>
              {taillesDisponibles.length > 0 ? (
                <div className="flex gap-1">
                  {taillesDisponibles.slice(0, 5).map(t => (
                    <span key={t} className="px-2 py-0.5 bg-stone-100 rounded text-[10px] font-semibold text-stone-600">{t}</span>
                  ))}
                  {taillesDisponibles.length > 5 && <span className="px-2 py-0.5 bg-stone-100 rounded text-[10px] text-stone-400">+{taillesDisponibles.length - 5}</span>}
                </div>
              ) : (
                <span className="text-xs text-red-500 font-semibold">Indisponible</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </div>
  )
}
