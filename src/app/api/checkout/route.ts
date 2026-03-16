import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { PRODUITS_MOCK } from '@/lib/produits-mock'
import { prixEffectif, enPromo } from '@/lib/types'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2025-12-18.acacia' })

export async function POST(req: NextRequest) {
  try {
    const { items, mode_livraison } = await req.json()
    const fraisLivraison = parseFloat(process.env.NEXT_PUBLIC_FRAIS_LIVRAISON || '5.90')

    for (const item of items) {
      const produit = PRODUITS_MOCK.find(p => p.id === item.produit.id)
      if (!produit) return NextResponse.json({ error: `Produit introuvable : ${item.produit.id}` }, { status: 400 })
      const stockDispo = produit.stocks.find((s: { taille: string; stock: number }) => s.taille === item.taille)?.stock ?? 0
      if (item.quantite > stockDispo) {
        return NextResponse.json({
          error: `Stock insuffisant pour "${produit.nom}" taille ${item.taille} (demandé: ${item.quantite}, disponible: ${stockDispo})`,
        }, { status: 400 })
      }
    }

    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item: { produit: { id: string; nom: string; prix: number; couleur: string }; taille: string; quantite: number }) => {
      const produitRef = PRODUITS_MOCK.find(p => p.id === item.produit.id)
      const pe = produitRef ? prixEffectif(produitRef) : item.produit.prix
      const isPromo = produitRef ? enPromo(produitRef) : false
      return {
        price_data: {
          currency: 'eur',
          product_data: {
            name: `${item.produit.nom} — Taille ${item.taille}${isPromo ? ' (PROMO)' : ''}`,
            description: `Couleur: ${item.produit.couleur}`,
          },
          unit_amount: Math.round(pe * 100),
        },
        quantity: item.quantite,
      }
    })

    if (mode_livraison === 'livraison') {
      line_items.push({
        price_data: {
          currency: 'eur',
          product_data: { name: 'Livraison à domicile' },
          unit_amount: Math.round(fraisLivraison * 100),
        },
        quantity: 1,
      })
    }

    const origin = req.headers.get('origin') || 'http://localhost:3004'

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${origin}/commande/succes?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/panier`,
      shipping_address_collection: mode_livraison === 'livraison' ? { allowed_countries: ['FR', 'RE'] } : undefined,
      metadata: { mode_livraison },
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('Stripe checkout error:', err)
    return NextResponse.json({ error: 'Erreur paiement' }, { status: 500 })
  }
}
