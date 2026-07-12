'use client';

import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/components/cart-context';
import Icon from '@/components/Icons';
import { getCopy } from '@/lib/store';

export default function AddToCartButton({ product }) {
  const copy = getCopy('product');
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleAdd() {
    addItem(product, qty);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  }

  if (!product.inStock) {
    return (
      <p className="rounded-card border border-dashed border-line bg-surface px-4 py-3.5 text-sm text-muted">
        {copy.outOfStockNote}
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-stretch gap-3">
      <div
        className="flex items-center rounded-card border border-line bg-surface"
        role="group"
        aria-label={copy.qtyLabel}
      >
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          aria-label={`${copy.qtyLabel} −`}
          className="flex h-12 w-11 items-center justify-center text-muted transition-colors hover:text-ink"
        >
          <Icon name="minus" className="h-4 w-4" />
        </button>
        <span className="w-8 text-center font-mono text-sm" aria-live="polite">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(99, q + 1))}
          aria-label={`${copy.qtyLabel} +`}
          className="flex h-12 w-11 items-center justify-center text-muted transition-colors hover:text-ink"
        >
          <Icon name="plus" className="h-4 w-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-card bg-primary px-6 text-sm font-semibold text-primary-ink transition-all hover:brightness-110 active:scale-[0.99] sm:flex-none sm:min-w-52"
      >
        <Icon name={added ? 'check' : 'cart'} className="h-4.5 w-4.5" />
        {added ? copy.added : copy.addToCart}
      </button>
    </div>
  );
}
