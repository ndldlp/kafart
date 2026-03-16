'use client'

import { useState, useMemo } from 'react'
import { PRODUITS_MOCK, GAMMES_MOCK } from '@/lib/produits-mock'
import { Produit, Gamme, Promo, TAILLES_EU, TailleEU, StockTaille, prixEffectif, enPromo, margeUnitaire, valorisationStock } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'

type TabKey = 'produits' | 'stocks' | 'gammes' | 'promos' | 'commandes' | 'config'
const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: 'produits', icon: 'fa-tshirt', label: 'Produits' },
  { key: 'stocks', icon: 'fa-boxes-stacked', label: 'Stocks' },
  { key: 'gammes', icon: 'fa-layer-group', label: 'Gammes' },
  { key: 'promos', icon: 'fa-tags', label: 'Promos' },
  { key: 'commandes', icon: 'fa-receipt', label: 'Commandes' },
  { key: 'config', icon: 'fa-cog', label: 'Config' },
]

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [password, setPassword] = useState('')
  const [produits, setProduits] = useState<Produit[]>(PRODUITS_MOCK)
  const [gammes, setGammes] = useState<Gamme[]>(GAMMES_MOCK)
  const [editing, setEditing] = useState<Produit | null>(null)
  const [editingGamme, setEditingGamme] = useState<Gamme | null>(null)
  const [fraisLivraison, setFraisLivraison] = useState(process.env.NEXT_PUBLIC_FRAIS_LIVRAISON || '5.90')
  const [tab, setTab] = useState<TabKey>('produits')
  const [promoGlobale, setPromoGlobale] = useState({ actif: false, remise_pct: 10, date_debut: '', date_fin: '' })

  const stats = useMemo(() => {
    const totalPieces = produits.reduce((s, p) => s + p.stocks.reduce((ss, t) => ss + t.stock, 0), 0)
    const valoStock = produits.reduce((s, p) => s + valorisationStock(p), 0)
    const valoVente = produits.reduce((s, p) => {
      const qty = p.stocks.reduce((ss, t) => ss + t.stock, 0)
      return s + qty * prixEffectif(p)
    }, 0)
    const margeTotale = valoVente - valoStock
    const nbPromo = produits.filter(p => enPromo(p)).length
    return { totalPieces, valoStock, valoVente, margeTotale, nbPromo }
  }, [produits])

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

  const gammeNom = (id: string) => gammes.find(g => g.id === id)?.nom || '—'

  const emptyProduit = (): Produit => ({
    id: uuidv4(), nom: '', description: '', prix: 0, cout_unitaire: 0, images: [], categorie: 'classique',
    gamme_id: gammes[0]?.id || '', couleur: '', stocks: TAILLES_EU.map(t => ({ taille: t, stock: 0 })), actif: true,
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

  const handleSaveGamme = (g: Gamme) => {
    setGammes(prev => {
      const idx = prev.findIndex(x => x.id === g.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = g; return next }
      return [...prev, g]
    })
    setEditingGamme(null)
  }

  const handleDeleteGamme = (id: string) => {
    if (produits.some(p => p.gamme_id === id)) { alert('Impossible : des produits utilisent cette gamme.'); return }
    if (!confirm('Supprimer cette gamme ?')) return
    setGammes(prev => prev.filter(g => g.id !== id))
  }

  const applyPromoGlobale = () => {
    if (!promoGlobale.date_debut || !promoGlobale.date_fin) { alert('Renseignez les dates de promo.'); return }
    if (!confirm(`Appliquer -${promoGlobale.remise_pct}% sur TOUS les produits du ${promoGlobale.date_debut} au ${promoGlobale.date_fin} ?`)) return
    setProduits(prev => prev.map(p => ({
      ...p,
      promo: {
        prix_promo: Math.round(p.prix * (1 - promoGlobale.remise_pct / 100) * 100) / 100,
        date_debut: promoGlobale.date_debut,
        date_fin: promoGlobale.date_fin,
        actif: true,
      },
      updated: new Date().toISOString(),
    })))
  }

  const clearAllPromos = () => {
    if (!confirm('Retirer TOUTES les promotions en cours ?')) return
    setProduits(prev => prev.map(p => ({ ...p, promo: undefined, updated: new Date().toISOString() })))
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/logo-kafart.png" alt="KAF'ART" className="w-9 h-9 rounded-full" />
            <span className="font-black text-stone-800">Admin KAF&apos;ART</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${tab === t.key ? 'bg-amber-500 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                <i className={`fas ${t.icon} mr-1.5`}></i>{t.label}
              </button>
            ))}
          </div>
          <button onClick={() => setLoggedIn(false)} className="text-sm text-stone-400 hover:text-red-500"><i className="fas fa-sign-out-alt mr-1"></i>Déco</button>
        </div>
      </header>

      {/* KPIs */}
      <div className="max-w-[1400px] mx-auto px-6 pt-6">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Pièces en stock', value: stats.totalPieces.toString(), icon: 'fa-boxes-stacked', color: 'text-blue-600' },
            { label: 'Valorisation (coût)', value: `${stats.valoStock.toFixed(0)} €`, icon: 'fa-coins', color: 'text-amber-600' },
            { label: 'Valorisation (vente)', value: `${stats.valoVente.toFixed(0)} €`, icon: 'fa-euro-sign', color: 'text-green-600' },
            { label: 'Marge potentielle', value: `${stats.margeTotale.toFixed(0)} €`, icon: 'fa-chart-line', color: 'text-emerald-600' },
            { label: 'En promo', value: `${stats.nbPromo} / ${produits.length}`, icon: 'fa-tags', color: 'text-red-500' },
          ].map(kpi => (
            <div key={kpi.label} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center gap-2 text-xs text-stone-500 mb-1"><i className={`fas ${kpi.icon} ${kpi.color}`}></i>{kpi.label}</div>
              <div className={`text-xl font-black ${kpi.color}`}>{kpi.value}</div>
            </div>
          ))}
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto px-6 py-6">

        {/* ═══════ TAB PRODUITS ═══════ */}
        {tab === 'produits' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-stone-800">Produits ({produits.length})</h2>
              <button onClick={() => setEditing(emptyProduit())} className="px-5 py-2.5 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-colors shadow-lg">
                <i className="fas fa-plus mr-2"></i>Nouveau produit
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-md overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Produit</th>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Gamme</th>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Couleur</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Coût U.</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Prix vente</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Prix promo</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Marge U.</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Stock</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Valo. stock</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Actif</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {produits.map(p => {
                    const totalStock = p.stocks.reduce((s, t) => s + t.stock, 0)
                    const pe = prixEffectif(p)
                    const isPromo = enPromo(p)
                    const marge = margeUnitaire(p)
                    const valo = valorisationStock(p)
                    return (
                      <tr key={p.id} className={`hover:bg-stone-50 transition-colors ${!p.actif ? 'opacity-40' : ''}`}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-stone-800">{p.nom}</div>
                          <div className="text-xs text-stone-400 mt-0.5">{p.stocks.filter(s => s.stock > 0).map(s => s.taille).join(', ') || '—'}</div>
                        </td>
                        <td className="px-4 py-3"><span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium">{gammeNom(p.gamme_id)}</span></td>
                        <td className="px-4 py-3 text-stone-600">{p.couleur}</td>
                        <td className="px-4 py-3 text-right font-mono text-stone-500">{p.cout_unitaire.toFixed(2)} €</td>
                        <td className="px-4 py-3 text-right font-bold text-stone-700">{p.prix.toFixed(2)} €</td>
                        <td className="px-4 py-3 text-right">
                          {isPromo ? (
                            <span className="font-bold text-red-600">{pe.toFixed(2)} €</span>
                          ) : (
                            <span className="text-stone-300">—</span>
                          )}
                        </td>
                        <td className={`px-4 py-3 text-right font-mono ${marge < 0 ? 'text-red-600' : 'text-green-600'}`}>{marge.toFixed(2)} €</td>
                        <td className="px-4 py-3 text-center font-semibold">{totalStock}</td>
                        <td className="px-4 py-3 text-right font-mono text-stone-600">{valo.toFixed(0)} €</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {p.actif ? 'Oui' : 'Non'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <button onClick={() => setEditing({ ...p })} className="p-2 text-amber-600 hover:text-amber-800"><i className="fas fa-pen text-xs"></i></button>
                          <button onClick={() => handleDelete(p.id)} className="p-2 text-red-400 hover:text-red-600"><i className="fas fa-trash text-xs"></i></button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot className="bg-stone-50 border-t-2 border-stone-200">
                  <tr>
                    <td colSpan={7} className="px-4 py-3 font-bold text-stone-700">Totaux</td>
                    <td className="px-4 py-3 text-center font-black text-stone-800">{stats.totalPieces}</td>
                    <td className="px-4 py-3 text-right font-black text-stone-800">{stats.valoStock.toFixed(0)} €</td>
                    <td colSpan={2}></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* ═══════ TAB STOCKS ═══════ */}
        {tab === 'stocks' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-stone-800">Gestion des stocks</h2>
              <div className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-400"></span>En stock</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-400"></span>≤3</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-400"></span>Rupture</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-md overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600 sticky left-0 bg-stone-50 z-10 min-w-[200px]">Produit</th>
                    {TAILLES_EU.map(t => (
                      <th key={t} className="px-3 py-3 text-center font-semibold text-stone-600 min-w-[70px]">{t}</th>
                    ))}
                    <th className="px-4 py-3 text-center font-semibold text-stone-600 bg-stone-100">Total</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600 bg-stone-100">Valo.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {produits.map(p => {
                    const totalStock = p.stocks.reduce((s, t) => s + t.stock, 0)
                    return (
                      <tr key={p.id} className={`hover:bg-stone-50 transition-colors ${!p.actif ? 'opacity-40' : ''}`}>
                        <td className="px-4 py-3 sticky left-0 bg-white z-10">
                          <div className="font-bold text-stone-800">{p.nom}</div>
                          <div className="text-xs text-stone-400">{p.couleur} · Coût: {p.cout_unitaire.toFixed(2)} €</div>
                        </td>
                        {TAILLES_EU.map(t => {
                          const stockItem = p.stocks.find(s => s.taille === t)
                          const stock = stockItem?.stock ?? 0
                          const bg = stock === 0 ? 'bg-red-50' : stock <= 3 ? 'bg-amber-50' : ''
                          return (
                            <td key={t} className={`px-1 py-2 text-center ${bg}`}>
                              <input
                                type="number" min={0} value={stock}
                                onChange={e => {
                                  const val = Math.max(0, parseInt(e.target.value) || 0)
                                  setProduits(prev => prev.map(prod => {
                                    if (prod.id !== p.id) return prod
                                    const newStocks = prod.stocks.some(s => s.taille === t)
                                      ? prod.stocks.map(s => s.taille === t ? { ...s, stock: val } : s)
                                      : [...prod.stocks, { taille: t as TailleEU, stock: val }]
                                    return { ...prod, stocks: newStocks, updated: new Date().toISOString() }
                                  }))
                                }}
                                className={`w-14 px-1 py-1.5 border rounded-lg text-center text-sm font-mono focus:ring-2 focus:ring-amber-400 outline-none ${
                                  stock === 0 ? 'border-red-200 text-red-400 bg-red-50' : stock <= 3 ? 'border-amber-200 text-amber-600 bg-amber-50' : 'border-stone-200 text-stone-700'
                                }`}
                              />
                            </td>
                          )
                        })}
                        <td className="px-4 py-3 text-center bg-stone-50">
                          <span className={`font-black text-lg ${totalStock === 0 ? 'text-red-500' : totalStock <= 10 ? 'text-amber-600' : 'text-green-600'}`}>{totalStock}</span>
                        </td>
                        <td className="px-4 py-3 text-right bg-stone-50 font-mono text-sm text-stone-600">{valorisationStock(p).toFixed(0)} €</td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot className="bg-stone-50 border-t-2 border-stone-200">
                  <tr>
                    <td className="px-4 py-3 font-bold text-stone-700 sticky left-0 bg-stone-50 z-10">Total général</td>
                    {TAILLES_EU.map(t => {
                      const total = produits.reduce((s, p) => s + (p.stocks.find(st => st.taille === t)?.stock ?? 0), 0)
                      return <td key={t} className="px-3 py-3 text-center font-bold text-stone-600">{total}</td>
                    })}
                    <td className="px-4 py-3 text-center font-black text-lg text-stone-800 bg-stone-100">{stats.totalPieces}</td>
                    <td className="px-4 py-3 text-right font-black text-stone-800 bg-stone-100">{stats.valoStock.toFixed(0)} €</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3">
              <p className="text-sm text-amber-800"><i className="fas fa-info-circle mr-2"></i>Produits à stock 0 = masqués en boutique. Tailles en rupture = non sélectionnables.</p>
            </div>
          </div>
        )}

        {/* ═══════ TAB GAMMES ═══════ */}
        {tab === 'gammes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-stone-800">Gammes de t-shirts ({gammes.length})</h2>
              <button onClick={() => setEditingGamme({ id: uuidv4(), nom: '', description: '', ordre: gammes.length + 1 })} className="px-5 py-2.5 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 transition-colors shadow-lg">
                <i className="fas fa-plus mr-2"></i>Nouvelle gamme
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gammes.sort((a, b) => a.ordre - b.ordre).map(g => {
                const nbProduits = produits.filter(p => p.gamme_id === g.id).length
                const totalStockGamme = produits.filter(p => p.gamme_id === g.id).reduce((s, p) => s + p.stocks.reduce((ss, t) => ss + t.stock, 0), 0)
                return (
                  <div key={g.id} className="bg-white rounded-2xl shadow-md p-5 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-black text-stone-800 text-lg">{g.nom}</h3>
                        {g.description && <p className="text-sm text-stone-500 mt-1">{g.description}</p>}
                      </div>
                      <span className="px-2 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg">#{g.ordre}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-stone-500 mt-4">
                      <span><i className="fas fa-tshirt mr-1"></i>{nbProduits} produit{nbProduits > 1 ? 's' : ''}</span>
                      <span><i className="fas fa-boxes-stacked mr-1"></i>{totalStockGamme} pièces</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => setEditingGamme({ ...g })} className="flex-1 py-2 text-sm bg-indigo-50 text-indigo-600 font-bold rounded-lg hover:bg-indigo-100 transition-colors">
                        <i className="fas fa-pen mr-1"></i>Modifier
                      </button>
                      <button onClick={() => handleDeleteGamme(g.id)} className="py-2 px-3 text-sm bg-red-50 text-red-500 font-bold rounded-lg hover:bg-red-100 transition-colors">
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ═══════ TAB PROMOS ═══════ */}
        {tab === 'promos' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-stone-800">Promotions</h2>

            {/* Promo globale */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h3 className="font-bold text-stone-700 mb-4"><i className="fas fa-percent text-red-500 mr-2"></i>Promotion globale (tous les t-shirts)</h3>
              <div className="grid sm:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="text-xs font-bold text-stone-600">Remise (%)</label>
                  <input type="number" min={1} max={90} value={promoGlobale.remise_pct} onChange={e => setPromoGlobale({ ...promoGlobale, remise_pct: parseInt(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2.5 border border-stone-200 rounded-xl text-center font-mono focus:ring-2 focus:ring-red-400 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-600">Date début</label>
                  <input type="date" value={promoGlobale.date_debut} onChange={e => setPromoGlobale({ ...promoGlobale, date_debut: e.target.value })} className="mt-1 w-full px-3 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-red-400 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-bold text-stone-600">Date fin</label>
                  <input type="date" value={promoGlobale.date_fin} onChange={e => setPromoGlobale({ ...promoGlobale, date_fin: e.target.value })} className="mt-1 w-full px-3 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-red-400 outline-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={applyPromoGlobale} className="flex-1 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors text-sm">
                    <i className="fas fa-tags mr-1"></i>Appliquer
                  </button>
                  <button onClick={clearAllPromos} className="py-2.5 px-3 bg-stone-100 text-stone-500 font-bold rounded-xl hover:bg-stone-200 transition-colors text-sm" title="Retirer toutes les promos">
                    <i className="fas fa-ban"></i>
                  </button>
                </div>
              </div>
            </div>

            {/* Promos individuelles */}
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-stone-600">Produit</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Prix normal</th>
                    <th className="px-4 py-3 text-right font-semibold text-stone-600">Prix promo</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Remise</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Début</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Fin</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Statut</th>
                    <th className="px-4 py-3 text-center font-semibold text-stone-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {produits.map(p => {
                    const isPromo = enPromo(p)
                    const hasPromo = !!p.promo
                    const remisePct = hasPromo ? Math.round((1 - p.promo!.prix_promo / p.prix) * 100) : 0
                    return (
                      <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-stone-800">{p.nom}</div>
                          <div className="text-xs text-stone-400">{p.couleur}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-stone-600">{p.prix.toFixed(2)} €</td>
                        <td className="px-4 py-3 text-right">
                          <input
                            type="number" step="0.01" min={0}
                            value={p.promo?.prix_promo ?? ''}
                            placeholder="—"
                            onChange={e => {
                              const val = parseFloat(e.target.value)
                              setProduits(prev => prev.map(prod => {
                                if (prod.id !== p.id) return prod
                                if (!e.target.value) return { ...prod, promo: undefined }
                                return {
                                  ...prod,
                                  promo: { prix_promo: val, date_debut: prod.promo?.date_debut || '', date_fin: prod.promo?.date_fin || '', actif: prod.promo?.actif ?? true },
                                }
                              }))
                            }}
                            className="w-24 px-2 py-1.5 border border-stone-200 rounded-lg text-right text-sm font-mono focus:ring-2 focus:ring-red-400 outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          {hasPromo ? <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">-{remisePct}%</span> : <span className="text-stone-300">—</span>}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="date"
                            value={p.promo?.date_debut || ''}
                            onChange={e => {
                              setProduits(prev => prev.map(prod => {
                                if (prod.id !== p.id || !prod.promo) return prod
                                return { ...prod, promo: { ...prod.promo, date_debut: e.target.value } }
                              }))
                            }}
                            className="w-32 px-1 py-1 border border-stone-200 rounded-lg text-xs focus:ring-2 focus:ring-red-400 outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="date"
                            value={p.promo?.date_fin || ''}
                            onChange={e => {
                              setProduits(prev => prev.map(prod => {
                                if (prod.id !== p.id || !prod.promo) return prod
                                return { ...prod, promo: { ...prod.promo, date_fin: e.target.value } }
                              }))
                            }}
                            className="w-32 px-1 py-1 border border-stone-200 rounded-lg text-xs focus:ring-2 focus:ring-red-400 outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 text-center">
                          {isPromo ? (
                            <span className="px-2 py-1 bg-red-500 text-white rounded-full text-[10px] font-bold uppercase">Active</span>
                          ) : hasPromo ? (
                            <span className="px-2 py-1 bg-stone-200 text-stone-600 rounded-full text-[10px] font-bold uppercase">Planifiée</span>
                          ) : (
                            <span className="text-stone-300">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {hasPromo && (
                            <button onClick={() => setProduits(prev => prev.map(prod => prod.id === p.id ? { ...prod, promo: undefined } : prod))} className="p-1.5 text-red-400 hover:text-red-600" title="Retirer la promo">
                              <i className="fas fa-ban text-xs"></i>
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═══════ TAB CONFIG ═══════ */}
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

        {/* ═══════ TAB COMMANDES ═══════ */}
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

      {/* ═══════ MODAL PRODUIT ═══════ */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-stone-800">{produits.find(p => p.id === editing.id) ? 'Modifier' : 'Nouveau'} produit</h3>
              <button onClick={() => setEditing(null)} className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center"><i className="fas fa-times text-stone-500"></i></button>
            </div>

            <div className="space-y-5">
              {/* Nom + Couleur */}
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

              {/* Description */}
              <div>
                <label className="text-sm font-bold text-stone-700">Description</label>
                <textarea value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} rows={3} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none resize-none" />
              </div>

              {/* Prix vente + Coût unitaire + Gamme */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-bold text-stone-700">Prix de vente (€)</label>
                  <input type="number" step="0.01" value={editing.prix} onChange={e => setEditing({ ...editing, prix: parseFloat(e.target.value) || 0 })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none font-mono" />
                </div>
                <div>
                  <label className="text-sm font-bold text-stone-700">Coût unitaire (€)</label>
                  <input type="number" step="0.01" value={editing.cout_unitaire} onChange={e => setEditing({ ...editing, cout_unitaire: parseFloat(e.target.value) || 0 })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none font-mono" />
                  {editing.prix > 0 && editing.cout_unitaire > 0 && (
                    <p className="text-xs mt-1 text-green-600 font-semibold">Marge : {(editing.prix - editing.cout_unitaire).toFixed(2)} € ({Math.round((1 - editing.cout_unitaire / editing.prix) * 100)}%)</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-bold text-stone-700">Gamme</label>
                  <select value={editing.gamme_id} onChange={e => setEditing({ ...editing, gamme_id: e.target.value, categorie: e.target.value })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-400 outline-none bg-white">
                    {gammes.sort((a, b) => a.ordre - b.ordre).map(g => (
                      <option key={g.id} value={g.id}>{g.nom}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Promo individuelle */}
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-bold text-red-700"><i className="fas fa-tags mr-1"></i>Promotion</label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={!!editing.promo?.actif} onChange={e => {
                      if (e.target.checked) {
                        setEditing({ ...editing, promo: { prix_promo: Math.round(editing.prix * 0.9 * 100) / 100, date_debut: new Date().toISOString().slice(0, 10), date_fin: '', actif: true } })
                      } else {
                        setEditing({ ...editing, promo: undefined })
                      }
                    }} className="rounded border-red-300 text-red-500 focus:ring-red-400" />
                    <span className="text-sm font-medium text-red-700">Activer une promo</span>
                  </label>
                </div>
                {editing.promo && (
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-red-600">Prix promo (€)</label>
                      <input type="number" step="0.01" value={editing.promo.prix_promo} onChange={e => setEditing({ ...editing, promo: { ...editing.promo!, prix_promo: parseFloat(e.target.value) || 0 } })} className="mt-1 w-full px-3 py-2 border border-red-200 rounded-lg text-sm font-mono focus:ring-2 focus:ring-red-400 outline-none" />
                      {editing.prix > 0 && editing.promo.prix_promo > 0 && (
                        <p className="text-[10px] mt-1 text-red-600 font-semibold">-{Math.round((1 - editing.promo.prix_promo / editing.prix) * 100)}%</p>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-bold text-red-600">Début</label>
                      <input type="date" value={editing.promo.date_debut} onChange={e => setEditing({ ...editing, promo: { ...editing.promo!, date_debut: e.target.value } })} className="mt-1 w-full px-3 py-2 border border-red-200 rounded-lg text-sm focus:ring-2 focus:ring-red-400 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-red-600">Fin</label>
                      <input type="date" value={editing.promo.date_fin} onChange={e => setEditing({ ...editing, promo: { ...editing.promo!, date_fin: e.target.value } })} className="mt-1 w-full px-3 py-2 border border-red-200 rounded-lg text-sm focus:ring-2 focus:ring-red-400 outline-none" />
                    </div>
                  </div>
                )}
              </div>

              {/* Flags */}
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

      {/* ═══════ MODAL GAMME ═══════ */}
      {editingGamme && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-stone-800">{gammes.find(g => g.id === editingGamme.id) ? 'Modifier' : 'Nouvelle'} gamme</h3>
              <button onClick={() => setEditingGamme(null)} className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 flex items-center justify-center"><i className="fas fa-times text-stone-500"></i></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-stone-700">Nom de la gamme</label>
                <input value={editingGamme.nom} onChange={e => setEditingGamme({ ...editingGamme, nom: e.target.value })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none" placeholder="Ex : Tropical" />
              </div>
              <div>
                <label className="text-sm font-bold text-stone-700">Description</label>
                <textarea value={editingGamme.description || ''} onChange={e => setEditingGamme({ ...editingGamme, description: e.target.value })} rows={2} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none resize-none" />
              </div>
              <div>
                <label className="text-sm font-bold text-stone-700">Ordre d&apos;affichage</label>
                <input type="number" min={1} value={editingGamme.ordre} onChange={e => setEditingGamme({ ...editingGamme, ordre: parseInt(e.target.value) || 1 })} className="mt-1 w-full px-4 py-2.5 border border-stone-200 rounded-xl focus:ring-2 focus:ring-indigo-400 outline-none text-center" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => handleSaveGamme(editingGamme)} className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold rounded-xl hover:shadow-lg transition-all">
                <i className="fas fa-check mr-2"></i>Enregistrer
              </button>
              <button onClick={() => setEditingGamme(null)} className="px-6 py-3 bg-stone-100 text-stone-600 font-bold rounded-xl hover:bg-stone-200">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
