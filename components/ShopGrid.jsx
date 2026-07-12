'use client';

import { useMemo, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import Icon from '@/components/Icons';
import { getCopy } from '@/lib/store';

/**
 * Client-side searchable grid. Receives its product list from a statically
 * rendered server page, so category pages stay fully static for SEO while
 * search filters instantly in the browser.
 */
export default function ShopGrid({ products }) {
  const copy = getCopy('shop');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const haystack = [
        p.name,
        p.sku,
        p.category,
        p.description,
        ...Object.values(p.specs || {}),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, query]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">{copy.searchPlaceholder}</span>
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full rounded-card border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </label>
        <p className="font-mono text-xs text-muted" aria-live="polite">
          {visible.length} {copy.resultsLabel}
        </p>
      </div>

      {visible.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center">
          <h2 className="font-display text-lg font-semibold">{copy.emptyHeading}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{copy.emptyText}</p>
        </div>
      )}
    </div>
  );
}
