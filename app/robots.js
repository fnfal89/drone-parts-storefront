import { getSiteUrl } from '@/lib/store';

/** /robots.txt — cart, order and API routes are kept out of the index. */
export default function robots() {
  const base = getSiteUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/cart', '/order/', '/api/'],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
