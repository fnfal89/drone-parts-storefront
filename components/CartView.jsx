'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/components/cart-context';
import Icon from '@/components/Icons';
import { formatPrice, getCopy } from '@/lib/store';

export default function CartView() {
  const copy = getCopy('cart');
  const { items, subtotal, updateQty, removeItem } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /**
   * Creates a Stripe Checkout Session via /api/checkout and redirects to
   * Stripe's hosted payment page. Only ids + quantities are sent — the server
   * re-derives prices from data/store.json.
   */
  async function handleCheckout() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({ id: item.id, quantity: item.qty })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url; // → Stripe-hosted Checkout
        return;
      }
      setError(data.error || copy.checkoutError);
    } catch {
      setError(copy.checkoutError);
    }
    setLoading(false);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line bg-surface px-6 py-16 text-center">
        <h2 className="font-display text-xl font-semibold">{copy.emptyHeading}</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">{copy.emptyText}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3 text-sm font-semibold text-primary-ink transition-all hover:brightness-110"
        >
          {copy.emptyCta}
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-card border border-line bg-raised">
              <Image
                src={item.image.src}
                alt={item.image.alt}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="truncate font-display text-sm font-semibold">{item.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-muted">
                  {formatPrice(item.price)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="flex items-center rounded-card border border-line"
                  role="group"
                  aria-label={item.name}
                >
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty - 1)}
                    aria-label={`${item.name} −`}
                    className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-ink"
                  >
                    <Icon name="minus" className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center font-mono text-sm">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty + 1)}
                    aria-label={`${item.name} +`}
                    className="flex h-9 w-9 items-center justify-center text-muted transition-colors hover:text-ink"
                  >
                    <Icon name="plus" className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="w-20 text-right font-mono text-sm font-medium text-primary">
                  {formatPrice(item.price * item.qty)}
                </p>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`${copy.removeLabel}: ${item.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-card text-muted transition-colors hover:bg-raised hover:text-ink"
                >
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="rounded-card border border-line bg-surface p-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <span className="text-sm text-muted">{copy.subtotalLabel}</span>
          <span className="font-mono text-lg font-semibold">{formatPrice(subtotal)}</span>
        </div>
        <p className="mt-3 text-xs text-muted">{copy.checkoutNote}</p>

        <button
          type="button"
          onClick={handleCheckout}
          disabled={loading}
          className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-card bg-primary text-sm font-semibold text-primary-ink transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? copy.processing : copy.checkoutButton}
          {!loading && <Icon name="arrowRight" className="h-4 w-4" />}
        </button>

        {error && (
          <p role="alert" className="mt-3 text-xs text-primary">
            {error}
          </p>
        )}

        <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted">
          {copy.secureNote}
        </p>
      </aside>
    </div>
  );
}
