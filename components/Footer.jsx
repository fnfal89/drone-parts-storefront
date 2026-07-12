import Link from 'next/link';
import Image from 'next/image';
import { getCategories, getSiteMeta } from '@/lib/store';

export default function Footer() {
  const meta = getSiteMeta();
  const copy = meta.copy.footer;
  const categories = getCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src={meta.logo.src} alt={meta.logo.alt} width={26} height={26} />
            <span className="font-display text-base font-bold tracking-tight">
              {meta.brandName}
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{copy.blurb}</p>
        </div>

        <nav aria-label={copy.shopHeading}>
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
            [ {copy.shopHeading} ]
          </h2>
          <ul className="mt-4 space-y-2.5">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/shop/${cat.slug}`}
                  className="text-sm text-muted transition-colors hover:text-ink"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={copy.companyHeading}>
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
            [ {copy.companyHeading} ]
          </h2>
          <ul className="mt-4 space-y-2.5">
            {meta.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cart" className="text-sm text-muted transition-colors hover:text-ink">
                {meta.copy.common.cart}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {meta.brandName}
          </p>
          <p>{copy.finePrint}</p>
        </div>
      </div>
    </footer>
  );
}
