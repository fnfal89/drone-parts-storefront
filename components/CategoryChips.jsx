import Link from 'next/link';
import { getCategories, getCopy } from '@/lib/store';

/**
 * Category filter chips as real links (/shop and /shop/[category]), so every
 * filtered view is a crawlable, statically generated page.
 */
export default function CategoryChips({ active = null }) {
  const categories = getCategories();
  const copy = getCopy('shop');

  const base =
    'inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors';
  const idle = 'border-line bg-surface text-muted hover:border-primary/60 hover:text-ink';
  const on = 'border-primary bg-primary text-primary-ink font-medium';

  return (
    <nav aria-label={copy.heading}>
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <li>
          <Link href="/shop" className={`${base} ${active === null ? on : idle}`}>
            {copy.allLabel}
          </Link>
        </li>
        {categories.map((cat) => (
          <li key={cat.slug}>
            <Link
              href={`/shop/${cat.slug}`}
              className={`${base} ${active === cat.slug ? on : idle}`}
            >
              {cat.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
