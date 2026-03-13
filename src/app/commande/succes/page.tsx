'use client'

import { useEffect } from 'react'
import { viderPanier } from '@/lib/panier'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

export default function SuccesPage() {
  useEffect(() => {
    viderPanier()
  }, [])

  return (
    <>
      <Navbar />
      <div className="pt-32 pb-20 max-w-2xl mx-auto px-6 text-center">
        <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-8">
          <i className="fas fa-check text-4xl text-green-500"></i>
        </div>
        <h1 className="text-3xl font-black text-stone-800 mb-4">Merci pour votre commande !</h1>
        <p className="text-stone-500 text-lg mb-8">
          Votre paiement a été accepté. Vous recevrez un email de confirmation.
        </p>
        <Link href="/" className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 text-white font-bold rounded-2xl hover:bg-amber-600 transition-colors shadow-lg">
          <i className="fas fa-arrow-left"></i>Retour à la boutique
        </Link>
      </div>
    </>
  )
}
