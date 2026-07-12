/**
 * SEO helpers: JSON-LD structured data builders + meta utilities.
 * Everything is derived from /data/store.json via lib/store.js.
 */
import { absUrl, getSiteMeta, productPath } from '@/lib/store';

/** Trim a description to a meta-friendly length without cutting mid-word. */
export function metaDescription(text, max = 155) {
  if (!text || text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/** schema.org Organization — rendered once in the root layout. */
export function orgJsonLd() {
  const meta = getSiteMeta();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: meta.brandName,
    description: meta.description,
    url: absUrl('/'),
    logo: absUrl(meta.logo.src),
  };
}

/** schema.org WebSite — helps search engines associate the brand and URL. */
export function websiteJsonLd() {
  const meta = getSiteMeta();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: meta.brandName,
    url: absUrl('/'),
  };
}

/** schema.org Product with Offer — rendered on each product detail page. */
export function productJsonLd(product) {
  const meta = getSiteMeta();
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: product.images.map((img) => absUrl(img.src)),
    category: product.category,
    brand: { '@type': 'Brand', name: meta.brandName },
    offers: {
      '@type': 'Offer',
      url: absUrl(productPath(product)),
      priceCurrency: meta.currency,
      price: product.price.toFixed(2),
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
}

/** schema.org BreadcrumbList for category and product pages. */
export function breadcrumbJsonLd(crumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absUrl(crumb.path),
    })),
  };
}
