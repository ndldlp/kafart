'use client'

import Link from 'next/link'
import { Produit } from '@/lib/types'

export default function ProductCard({ produit }: { produit: Produit }) {
  const totalStock = produit.stocks.reduce((s, t) => s + t.stock, 0)
  const tailles = produit.stocks.filter(s => s.stock > 0).map(s => s.taille)

  return (
    <Link href={`/produit/${produit.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-2xl transition-all duration-500 group-hover:-translate-y-1">
        {/* Image placeholder */}
        <div className="aspect-square bg-gradient-to-br from-stone-200 to-stone-300 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <i className="fas fa-tshirt text-6xl text-stone-400/60 group-hover:scale-110 transition-transform duration-500"></i>
              <p className="text-xs text-stone-400 mt-2 font-medium">{produit.couleur}</p>
            </div>
          </div>
          {produit.mise_en_avant && (
            <div className="absolute top-3 left-3 px-3 py-1 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
              Coup de cœur
            </div>
          )}
          {totalStock <= 5 && totalStock > 0 && (
            <div className="absolute top-3 right-3 px-3 py-1 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg">
              Stock limité
            </div>
          )}
        </div>

        <div className="p-5">
          <h3 className="font-bold text-lg text-stone-800 group-hover:text-amber-600 transition-colors">{produit.nom}</h3>
          <p className="text-sm text-stone-500 mt-1 line-clamp-2">{produit.description}</p>
          <div className="flex items-center justify-between mt-4">
            <span className="text-2xl font-black text-amber-600">{produit.prix.toFixed(2)} €</span>
            <div className="flex gap-1">
              {tailles.slice(0, 5).map(t => (
                <span key={t} className="px-2 py-0.5 bg-stone-100 rounded text-[10px] font-semibold text-stone-600">{t}</span>
              ))}
              {tailles.length > 5 && <span className="px-2 py-0.5 bg-stone-100 rounded text-[10px] text-stone-400">+{tailles.length - 5}</span>}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
