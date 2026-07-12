import { getCategories, getProducts, getSiteUrl, productPath } from '@/lib/store';

/** /sitemap.xml — generated from data/store.json at build time. */
export default function sitemap() {
  const base = getSiteUrl();
  const lastModified = new Date();

  const staticRoutes = ['', '/shop', '/about', '/contact'].map((path) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: path === '' ? 1 : 0.7,
  }));

  const categoryRoutes = getCategories().map((cat) => ({
    url: `${base}/shop/${cat.slug}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const productRoutes = getProducts().map((product) => ({
    url: `${base}${productPath(product)}`,
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
