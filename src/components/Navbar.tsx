'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { getPanier, nbArticles } from '@/lib/panier'

export default function Navbar() {
  const [count, setCount] = useState(0)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setCount(nbArticles(getPanier()))
    update()
    window.addEventListener('panier-update', update)
    window.addEventListener('storage', update)
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => {
      window.removeEventListener('panier-update', update)
      window.removeEventListener('storage', update)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <Image src="/images/logo-kafart.png" alt="KAF'ART KREATION" width={44} height={44} className="rounded-full shadow-lg group-hover:scale-110 transition-transform" />
          <div>
            <span className="text-xl font-black tracking-tight text-stone-900">KAF&apos;ART</span>
            <span className="block text-[10px] font-semibold tracking-[0.2em] uppercase -mt-1 text-amber-600">KREATION</span>
          </div>
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/" className="text-sm font-medium hover:text-amber-500 transition-colors hidden sm:block text-stone-700">
            Boutique
          </Link>
          <Link href="/panier" className="relative group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 bg-stone-100 text-stone-700">
              <i className="fas fa-shopping-bag"></i>
            </div>
            {count > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg animate-bounce">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  )
}
