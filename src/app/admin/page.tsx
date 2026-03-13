'use client'

import { useState } from 'react'
import { PRODUITS_MOCK } from '@/lib/produits-mock'
import { Produit, TAILLES_EU, TailleEU, StockTaille } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [password, setPassword] = useState('')
  const [produits, setProduits] = useState<Produit[]>(PRODUITS_MOCK)
  const [editing, setEditing] = useState<Produit | null>(null)
  const [fraisLivraison, setFraisLivraison] = useState(process.env.NEXT_PUBLIC_FRAIS_LIVRAISON || '5.90')
  const [tab, setTab] = useState<'produits' | 'commandes' | 'config'>('produits')

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-100">
        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">
          <div className="text-center mb-8">
            <img src="/images/logo-kafart.png" alt="KAF'ART" className="w-16 h-16 rounded-full mx-auto mb-4 shadow-lg" />
            <h1 className="text-2xl font-black text-stone-800">Administration</h1>
            <p className="text-stone-500 text-sm mt-1">KAF&apos;ART KREATION</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (password === (process.env.NEXT_PUBLIC_ADMIN_PASS || 'kafart-admin-2026')) setLoggedIn(true); else alert('Mot de passe incorrect') }}>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mot de passe admin" className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none" autoFocus />
            <button type="submit" className="w-full mt-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:shadow-lg transition-all">Connexion</button>
          </form>
        </div>
      </div>
    )
  }

  const emptyProduit = (): Produit => ({
    id: uuidv4(), nom: '', description: '', prix: 0, images: [], categorie: 'classique',
    couleur: '', stocks: TAILLES_EU.map(t => ({ taille: t, stock: 0 })), actif: true,
    mise_en_avant: false, created: new Date().toISOString(), updated: new Date().toISOString(),
  })

  const handleSave = (p: Produit) => {
    setProduits(prev => {
      const idx = prev.findIndex(x => x.id === p.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = { ...p, updated: new Date().toISOString() }; return next }
      return [...prev, p]
    })
    setEditing(null)
  }

  const handleDelete = (id: string) => {
    if (!confirm('Supprimer ce produit ?')) return
    setProduits(prev => prev.filter(p => p.id !== id))
  }

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Header admin */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/logo-kafart.png" alt="KAF'ART" className="w-9 h-9 rounded-full" />
            <span className="font-black text-stone-800">Admin KAF&apos;ART</span>
          </div>
          <div className="flex gap-2">
            {(['produits', 'commandes', 'config'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t ? 'bg-amber-500 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                <i className={`fas ${t === 'produits' ? 'fa-tshirt' : t === 'commandes' ? 'fa-receipt' : 'fa-cog'} mr-2`}></i>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <button onClick={() => setLoggedIn(false)} className="text-sm text-stone-400 hover:text-red-500"><i className="fas fa-sign-out-alt mr-1"></i>Déconnexion</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* TAB PRODUITS */}
        {tab === 'produits' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-stone-800">Produits ({produits.length})</h2>
              <button onClick={() => setEditing(emptyProduit())} className="px-5 py-2.5 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-colors shadow-lg">
                <i className="fas fa-plus mr-2"></i>Nouveau produit
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Produit</th>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Couleur</th>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Catégorie</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Prix</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Stock total</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Actif</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {produits.map(p => (
                    <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-stone-800">{p.nom}</div>
                        <div className="text-xs text-stone-400 mt-0.5">{p.stocks.filter(s => s.stock > 0).map(s => s.taille).join(', ')}</div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">{p.couleur}</td>
                      <td className="px-4 py-3"><span className="px-2 py-1 bg-stone-100 rounded-lg text-xs font-medium">{p.categorie}</span></td>
                      <td className="px-4 py-3 text-right font-bold text-amber-600">{p.prix.toFixed(2)} €</td>
                      <td className="px-4 py-3 text-center font-semibold">{p.stocks.reduce((s, t) => s + t.stock, 0)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {p.actif ? 'Oui' : 'Non'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setEditing({ ...p })} className="p-2 text-amber-600 hover:text-amber-800"><i className="fas fa-pen text-xs"></i></button>
                        <button onClick={() => handleDelete(p.id)} className="p-2 text-red-400 hover:text-red-600"><i className="fas fa-trash text-xs"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB CONFIG */}
        {tab === 'config' && (
          <div className="max-w-xl space-y-6">
            <h2 className="text-2xl font-black text-stone-800">Configuration</h2>
            <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
              <div>
                <label className="text-sm font-bold text-stone-700">Frais de livraison (€)</label>
                <input type="number" step="0.01" value={fraisLivraison} onChange={e => setFraisLivraison(e.target.value)} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none" />
                <p className="text-xs text-stone-400 mt-1">Montant ajouté pour l&apos;option &quot;Livré chez vous&quot;</p>
              </div>
              <button className="px-6 py-2.5 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600">Enregistrer</button>
            </div>
          </div>
        )}

        {/* TAB COMMANDES */}
        {tab === 'commandes' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-stone-800">Commandes</h2>
            <div className="text-center py-12 text-stone-400 bg-white rounded-2xl shadow-md">
              <i className="fas fa-receipt text-5xl mb-4"></i>
              <p>Les commandes apparaîtront ici une fois Stripe et Supabase configurés.</p>
            </div>
          </div>
        )}
      </main>

      {/* Modal édition produit */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-stone-800">{produits.find(p => p.id === editing.id) ? 'Modifier' : 'Nouveau'} produit</h3>
              <button onClick={() => setEditing(null)} className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center"><i className="fas fa-times text-stone-500"></i></button>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-stone-700">Nom du produit</label>
                  <input value={editing.nom} onChange={e => setEditing({ ...editing, nom: e.target.value })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none" placeholder="KAF Original — Noir" />
                </div>
                <div>
                  <label className="text-sm font-bold text-stone-700">Couleur</label>
                  <input value={editing.couleur} onChange={e => setEditing({ ...editing, couleur: e.target.value })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none" placeholder="Noir" />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-stone-700">Description</label>
                <textarea value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} rows={3} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none resize-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-bold text-stone-700">Prix (€)</label>
                  <input type="number" step="0.01" value={editing.prix} onChange={e => setEditing({ ...editing, prix: parseFloat(e.target.value) || 0 })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none font-mono" />
                </div>
                <div>
                  <label className="text-sm font-bold text-stone-700">Catégorie</label>
                  <select value={editing.categorie} onChange={e => setEditing({ ...editing, categorie: e.target.value })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none bg-white">
                    <option value="classique">Classique</option>
                    <option value="edition-limitee">Édition limitée</option>
                    <option value="tropical">Tropical</option>
                    <option value="streetwear">Streetwear</option>
                    <option value="collection">Collection</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editing.actif} onChange={e => setEditing({ ...editing, actif: e.target.checked })} className="rounded border-stone-300 text-amber-500 focus:ring-amber-400" />
                  <span className="text-sm font-medium text-stone-700">Actif (visible en boutique)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editing.mise_en_avant} onChange={e => setEditing({ ...editing, mise_en_avant: e.target.checked })} className="rounded border-stone-300 text-amber-500 focus:ring-amber-400" />
                  <span className="text-sm font-medium text-stone-700">Coup de cœur</span>
                </label>
              </div>

              {/* Stocks par taille */}
              <div>
                <label className="text-sm font-bold text-stone-700">Stock par taille européenne</label>
                <div className="grid grid-cols-4 gap-3 mt-3">
                  {TAILLES_EU.map(t => {
                    const stockItem = editing.stocks.find(s => s.taille === t)
                    const stock = stockItem?.stock || 0
                    return (
                      <div key={t} className="flex items-center gap-2 bg-stone-50 rounded-xl px-3 py-2">
                        <span className="font-bold text-sm text-stone-700 w-10">{t}</span>
                        <input
                          type="number" min={0} value={stock}
                          onChange={e => {
                            const val = parseInt(e.target.value) || 0
                            const newStocks: StockTaille[] = editing.stocks.some(s => s.taille === t)
                              ? editing.stocks.map(s => s.taille === t ? { ...s, stock: val } : s)
                              : [...editing.stocks, { taille: t as TailleEU, stock: val }]
                            setEditing({ ...editing, stocks: newStocks })
                          }}
                          className="w-full px-2 py-1.5 border border-stone-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-amber-400 outline-none"
                        />
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => handleSave(editing)} className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:shadow-lg transition-all">
                <i className="fas fa-check mr-2"></i>Enregistrer
              </button>
              <button onClick={() => setEditing(null)} className="px-6 py-3 bg-stone-100 text-stone-600 font-bold rounded-xl hover:bg-stone-200">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
