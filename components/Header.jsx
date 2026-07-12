'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getSiteMeta } from '@/lib/store';
import { useCart } from '@/components/cart-context';
import Icon from '@/components/Icons';

export default function Header() {
  const meta = getSiteMeta();
  const common = meta.copy.common;
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/85 backdrop-blur">
      {meta.announcement && (
        <p className="flex items-center justify-center gap-2 border-b border-line bg-surface px-4 py-1.5 text-center font-mono text-[11px] tracking-wide text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          {meta.announcement}
        </p>
      )}

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label={meta.brandName}>
          <Image src={meta.logo.src} alt={meta.logo.alt} width={30} height={30} priority />
          <span className="font-display text-lg font-bold tracking-tight">
            {meta.brandName}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {meta.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/cart"
            aria-label={common.openCart}
            className="relative flex h-10 w-10 items-center justify-center rounded-card border border-line bg-surface transition-colors hover:border-primary/60"
          >
            <Icon name="cart" className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[11px] font-semibold text-primary-ink">
                {count}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? common.close : common.menu}
            className="flex h-10 w-10 items-center justify-center rounded-card border border-line bg-surface transition-colors hover:border-primary/60 md:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Mobile"
          className="border-t border-line bg-surface px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col">
            {meta.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-card px-2 py-3 text-sm font-medium text-ink transition-colors hover:bg-raised"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
