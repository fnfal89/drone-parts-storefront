/**
 * Data access layer for /data/store.json.
 *
 * This is the ONLY module that imports the store file. Components and pages
 * never touch store.json directly — they call these helpers. To pivot the
 * shop to a different niche, replace /data/store.json (and the images it
 * points to). No component code changes.
 */
import store from '@/data/store.json';

/* ── Site-wide ─────────────────────────────────────────────────────── */

export function getStore() {
  return store;
}

export function getSiteMeta() {
  return store.siteMeta;
}

export function getTheme() {
  return store.siteMeta.theme;
}

/** Copy strings for a UI section, e.g. getCopy('cart'). */
export function getCopy(section) {
  return store.siteMeta.copy[section] || {};
}

/* ── Catalog ───────────────────────────────────────────────────────── */

export function getCategories() {
  return store.categories;
}

export function getCategory(slug) {
  return store.categories.find((c) => c.slug === slug) || null;
}

export function getProducts() {
  return store.products;
}

export function getProduct(id) {
  return store.products.find((p) => p.id === id) || null;
}

export function getProductsByCategory(slug) {
  return store.products.filter((p) => p.category === slug);
}

export function getFeaturedProducts(limit = 4) {
  return store.products.filter((p) => p.featured).slice(0, limit);
}

export function getRelatedProducts(product, limit = 3) {
  return store.products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, limit);
}

/** Canonical product URL path: /shop/[category]/[slug] */
export function productPath(product) {
  return `/shop/${product.category}/${product.id}`;
}

/* ── Formatting & URLs ─────────────────────────────────────────────── */

export function formatPrice(amount) {
  const { locale, currency } = store.siteMeta;
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

/** Base site URL — set NEXT_PUBLIC_SITE_URL in production (used by SEO/OG/sitemap). */
export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function absUrl(path = '/') {
  return new URL(path, getSiteUrl()).toString();
}
