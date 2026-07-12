# Propwash Supply — Modular Next.js Storefront

A deploy-ready e-commerce storefront (Next.js App Router + Tailwind CSS + Stripe
hosted Checkout) where **every product, brand, and copy string lives in one
file: [`data/store.json`](data/store.json)**. Pivot the entire store to a new
niche by editing that single file — no component changes required.

Ships as a fictional drone-parts brand ("Propwash Supply") with 14 products in
7 categories, generated placeholder imagery, full SEO wiring, and a working
cart → Stripe Checkout → webhook flow.

---

## Quickstart

```bash
npm install
cp .env.example .env.local        # add your Stripe test keys (see below)
npm run dev                       # → http://localhost:3000
```

Requires **Node.js ≥ 18.18** (20+ recommended).

> Note: this project was authored in a sandbox without network access, so
> `npm install`/`next build` could not be executed here. The code targets
> stable Next 15 / React 19 / Tailwind 4 APIs; if your install pulls newer
> majors and something complains, pin to the versions in `package.json`.

## Stripe setup (test mode)

1. Grab your **test** keys from <https://dashboard.stripe.com/test/apikeys>.
2. In `.env.local`:

   ```ini
   STRIPE_SECRET_KEY=sk_test_...          # ← drop in your real secret key
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...        # ← from `stripe listen` (below)
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

3. Checkout works immediately: products with an empty `stripePriceId` are
   charged via dynamic `price_data` built from the JSON price. Pay with test
   card **4242 4242 4242 4242**, any future expiry, any CVC.

### Webhook (order confirmation)

Local:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
# copy the printed whsec_... into STRIPE_WEBHOOK_SECRET, restart dev server
```

Production: Stripe Dashboard → Developers → **Webhooks → Add endpoint** →
`https://YOUR-DOMAIN/api/webhooks/stripe`, subscribe to
`checkout.session.completed` (plus the two `async_payment_*` events), then put
that endpoint's signing secret in the `STRIPE_WEBHOOK_SECRET` env var. The
fulfillment hook (database write / email / inventory) is marked with a
`FULFILLMENT HOOK` comment in
[`app/api/webhooks/stripe/route.js`](app/api/webhooks/stripe/route.js).

### Using real Stripe Prices (recommended for production)

Create Products/Prices in the Stripe Dashboard, then paste each Price ID into
that product's `stripePriceId` in `data/store.json`
(e.g. `"stripePriceId": "price_1QAbC..."`). Any product with a `price_...`
value charges against your Stripe catalog; empty string keeps dynamic pricing.

## Deploy to Vercel

1. Push to GitHub → **vercel.com → New Project → Import**.
2. Add env vars in Vercel Project Settings: `STRIPE_SECRET_KEY`,
   `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, and
   `NEXT_PUBLIC_SITE_URL=https://your-domain.com` (used for sitemap, JSON-LD,
   OG URLs, and Checkout image URLs).
3. Deploy, then create the production webhook endpoint (previous section).

## ⟳ The pivot: reskinning to a new niche

Everything niche-specific is in `data/store.json`:

| Key | Controls |
|---|---|
| `siteMeta.brandName / tagline / description` | Brand identity + default SEO |
| `siteMeta.theme.colors` | Full color system (Tailwind tokens are generated from these at runtime) |
| `siteMeta.nav / announcement / valueProps / checkout / copy.*` | Navigation, banner, USPs, shipping countries, **every UI string** (buttons, empty states, About/Contact/404 text) |
| `categories[]` | slug, name, description, tile image |
| `products[]` | `id` (slug), `name`, `sku`, `category`, `price`, `description`, `images[]`, `specs{}`, `stripePriceId`, `inStock`, `featured` |

Steps:

1. Replace `data/store.json` contents (keep the same schema — the file itself
   is the contract; any LLM can regenerate it: *"produce a store.json matching
   this exact schema for a [candle / coffee / keyboard] store"*).
2. Regenerate placeholder imagery to match the new data + palette:

   ```bash
   npm run placeholders     # needs Python 3 + Pillow (pip install pillow)
   ```

   …or drop real photos at the same paths the JSON references.
3. Done. Routes, sitemap, JSON-LD, nav, footer, theming all follow the data.

`valueProps[].icon` must be one of the names in
[`components/Icons.jsx`](components/Icons.jsx):
`truck, shield, chat, rotate, box, spark, mail, phone, pin`.

## Project structure

```
data/store.json               ← the entire store (edit this)
lib/store.js                  ← typed-ish accessors over the JSON
lib/seo.js                    ← meta + JSON-LD builders
app/
  layout.js                   ← theme injection from JSON, fonts, header/footer
  page.js                     ← home (hero / categories / featured / value props)
  shop/                       ← /shop, /shop/[category], /shop/[category]/[slug]
  cart/  order/confirmed/     ← cart (noindex) + Stripe success page
  about/  contact/            ← content pages fed by copy.*
  api/checkout/               ← creates Stripe Checkout Sessions (server-validated)
  api/webhooks/stripe/        ← signature-verified order confirmation
  sitemap.js  robots.js       ← generated from the JSON
components/                   ← token-styled UI (no hardcoded colors/copy)
scripts/generate-placeholders.py ← schematic-style placeholder art from the JSON
```

## SEO

Per-page `generateMetadata` (title template from brand), canonical URLs, Open
Graph + Twitter cards, `Product`/`BreadcrumbList`/`Organization`/`WebSite`
JSON-LD, image `alt` text from the data file, clean crawlable URLs
(`/shop/[category]/[slug]`, fully static via `generateStaticParams`),
`sitemap.xml` + `robots.txt` (cart/order/api disallowed), `next/image`
everywhere.

## Notes & limits

- Cart persists in `localStorage`; checkout math is **always** re-derived
  server-side from `store.json` — a tampered client can't change prices.
- No database: orders live in Stripe (Dashboard → Payments). Add persistence
  in the webhook's fulfillment hook when needed.
- Prices in `store.json` are in major units (`129.99` = $129.99); currency and
  locale come from `siteMeta.currency` / `siteMeta.locale`.
