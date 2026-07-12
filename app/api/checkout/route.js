/**
 * POST /api/checkout
 *
 * Creates a Stripe Checkout Session (hosted, redirect-based — no card form in
 * this app) and returns { url } for the client to redirect to.
 *
 * Security model: the client sends ONLY [{ id, quantity }]. Names, prices and
 * stock are re-derived here from data/store.json, so a tampered cart cannot
 * change what gets charged.
 *
 * Pricing modes per product (data/store.json → products[].stripePriceId):
 *   • ""            → dynamic `price_data` built from store.json price.
 *                     Works immediately in test mode with just a secret key.
 *   • "price_..."   → ▶ DROP IN A REAL STRIPE PRICE ID HERE to charge against
 *                     a Product/Price defined in your Stripe Dashboard
 *                     (recommended for production: enables Stripe reporting,
 *                     tax codes, and price changes without redeploys).
 */
import Stripe from 'stripe';
import { absUrl, getProduct, getSiteMeta, getSiteUrl } from '@/lib/store';

export const runtime = 'nodejs';

const MAX_LINE_ITEMS = 50;
const MAX_QTY = 99;

export async function POST(req) {
  // ▶ DROP IN YOUR REAL SECRET KEY via env: STRIPE_SECRET_KEY (see .env.example)
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return Response.json(
      { error: 'Payments are not configured yet. Set STRIPE_SECRET_KEY.' },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const items = Array.isArray(body?.items) ? body.items.slice(0, MAX_LINE_ITEMS) : [];
  if (items.length === 0) {
    return Response.json({ error: 'Cart is empty.' }, { status: 400 });
  }

  const meta = getSiteMeta();
  const siteUrl = getSiteUrl();
  const lineItems = [];

  for (const entry of items) {
    const quantity = Math.min(Math.max(parseInt(entry?.quantity, 10) || 1, 1), MAX_QTY);
    const product = getProduct(entry?.id);

    if (!product) {
      return Response.json({ error: 'Unknown product in cart.' }, { status: 400 });
    }
    if (!product.inStock) {
      return Response.json(
        { error: `Out of stock: ${product.name}` },
        { status: 400 }
      );
    }

    if (product.stripePriceId) {
      // Catalog mode — uses the Price object from your Stripe Dashboard.
      lineItems.push({ price: product.stripePriceId, quantity });
    } else {
      // Dynamic mode — price defined by store.json.
      lineItems.push({
        quantity,
        price_data: {
          currency: meta.currency.toLowerCase(),
          unit_amount: Math.round(product.price * 100),
          product_data: {
            name: product.name,
            // Stripe requires publicly reachable HTTPS image URLs; skipped on localhost.
            ...(siteUrl.startsWith('https')
              ? { images: [absUrl(product.images[0].src)] }
              : {}),
          },
        },
      });
    }
  }

  try {
    const stripe = new Stripe(secretKey);
    const origin = req.headers.get('origin') || siteUrl;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      success_url: `${origin}/order/confirmed?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
      shipping_address_collection: {
        allowed_countries: meta.checkout.shippingCountries,
      },
      // Compact cart snapshot for the webhook / fulfillment (500-char limit).
      metadata: {
        cart: items
          .map((i) => `${i.id}:${i.quantity}`)
          .join(',')
          .slice(0, 490),
      },
      // Optional extras — uncomment as needed:
      // automatic_tax: { enabled: true },            // requires Stripe Tax
      // allow_promotion_codes: true,
      // shipping_options: [{ shipping_rate: 'shr_...' }],
    });

    return Response.json({ url: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err?.message);
    return Response.json(
      { error: 'Unable to start checkout. Please try again.' },
      { status: 500 }
    );
  }
}
