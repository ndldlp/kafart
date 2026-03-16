'use client'

import Navbar from '@/components/Navbar'
import ProductCard from '@/components/ProductCard'
import Image from 'next/image'
import { PRODUITS_MOCK, GAMMES_MOCK } from '@/lib/produits-mock'
import { useState } from 'react'

export default function HomePage() {
  const [gammeFilter, setGammeFilter] = useState('')
  const produits = PRODUITS_MOCK.filter(p => p.actif && p.stocks.some(s => s.stock > 0) && (!gammeFilter || p.gamme_id === gammeFilter))

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[100vh] flex items-center justify-center overflow-hidden bg-white">
        <Image
          src="/images/reunion-flag.png"
          alt="La Réunion"
          fill
          className="object-contain opacity-15"
          priority
        />
        <div className="relative z-10 text-center px-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/30 bg-amber-500/10 mb-8">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span className="text-amber-600 text-xs font-semibold uppercase tracking-widest">Créations réunionnaises</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-stone-900 leading-[0.95] mb-6">
            KAF&apos;ART<br />
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">KREATION</span>
          </h1>
          <p className="text-lg text-stone-500 max-w-xl mx-auto mb-10">
            T-shirts uniques, sérigraphie artisanale, inspirés de La Réunion.
            Chaque pièce raconte une histoire.
          </p>
          <a href="#boutique" className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-2xl shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all">
            <i className="fas fa-shopping-bag"></i>
            Voir la collection
          </a>
        </div>
      </section>

      {/* Boutique */}
      <section id="boutique" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-stone-800">La Collection</h2>
          <p className="text-stone-500 mt-2">Trouvez le t-shirt qui vous ressemble</p>
        </div>

        {/* Filtres gammes */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => setGammeFilter('')}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              gammeFilter === '' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' : 'bg-white text-stone-600 hover:bg-stone-100 shadow-md'
            }`}
          >
            <i className="fas fa-th mr-2"></i>Tout
          </button>
          {GAMMES_MOCK.sort((a, b) => a.ordre - b.ordre).map(g => (
            <button
              key={g.id}
              onClick={() => setGammeFilter(g.id)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                gammeFilter === g.id ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30' : 'bg-white text-stone-600 hover:bg-stone-100 shadow-md'
              }`}
            >
              {g.nom}
            </button>
          ))}
        </div>

        {/* Grille produits */}
        {produits.length === 0 ? (
          <div className="text-center py-20 text-stone-400">
            <i className="fas fa-box-open text-5xl mb-4"></i>
            <p className="text-lg">Aucun produit dans cette catégorie</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {produits.map(p => <ProductCard key={p.id} produit={p} />)}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Image src="/images/logo-kafart.png" alt="KAF'ART" width={32} height={32} className="rounded-full" />
              <div>
                <span className="text-white font-black">KAF&apos;ART KREATION</span>
                <p className="text-sm">Créations artisanales — La Réunion</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Image src="/logo-reunion.png" alt="La Réunion" width={36} height={36} className="opacity-50" />
              <span className="text-[10px] text-stone-500 font-semibold tracking-wider">C LU KE LA FÉ</span>
            </div>
          </div>
          <p className="text-xs mt-6 text-stone-600 text-center">© {new Date().getFullYear()} KAF&apos;ART KREATION. Tous droits réservés.</p>
        </div>
      </footer>
    </>
  )
}
