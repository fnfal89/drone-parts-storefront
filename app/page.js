import Link from 'next/link';
import Image from 'next/image';
import {
  getCategories,
  getFeaturedProducts,
  getSiteMeta,
} from '@/lib/store';
import ProductCard from '@/components/ProductCard';
import SectionTag from '@/components/SectionTag';
import Icon from '@/components/Icons';

export default function HomePage() {
  const meta = getSiteMeta();
  const copy = meta.copy.home;
  const categories = getCategories();
  const featured = getFeaturedProducts(4);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 bg-grid mask-fade-b opacity-40"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
              [ {copy.heroKicker} ]
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {copy.heroHeadline}
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
              {copy.heroSub}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3.5 text-sm font-semibold text-primary-ink transition-all hover:brightness-110"
              >
                {copy.heroCtaPrimary}
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-card border border-line bg-surface px-6 py-3.5 text-sm font-semibold transition-colors hover:border-primary/60"
              >
                {copy.heroCtaSecondary}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line">
              <Image
                src={meta.heroImage.src}
                alt={meta.heroImage.alt}
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            {/* Corner brackets — silkscreen framing around the hero visual */}
            <span
              className="absolute -left-2 -top-2 h-5 w-5 border-l-2 border-t-2 border-accent"
              aria-hidden="true"
            />
            <span
              className="absolute -bottom-2 -right-2 h-5 w-5 border-b-2 border-r-2 border-accent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTag>{copy.categoriesTag}</SectionTag>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {copy.categoriesHeading}
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {categories.map((cat) => (
            <li key={cat.slug}>
              <Link
                href={`/shop/${cat.slug}`}
                className="group relative block overflow-hidden rounded-card border border-line bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60"
              >
                <div className="relative aspect-[3/2]">
                  <Image
                    src={cat.image.src}
                    alt={cat.image.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
                  <span className="font-display text-sm font-semibold">{cat.name}</span>
                  <Icon
                    name="arrowRight"
                    className="h-4 w-4 text-muted transition-all group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured products */}
      <section className="border-y border-line bg-surface/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionTag>{copy.featuredTag}</SectionTag>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {copy.featuredHeading}
              </h2>
              <p className="mt-2 max-w-md text-sm text-muted">{copy.featuredSub}</p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-accent transition-colors hover:text-ink"
            >
              {meta.copy.common.viewAll}
              <Icon name="arrowRight" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Value props */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionTag>{copy.valueTag}</SectionTag>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {copy.valueHeading}
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {meta.valueProps.map((prop) => (
            <li
              key={prop.title}
              className="rounded-card border border-line bg-surface p-5"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-card border border-line bg-raised text-primary">
                <Icon name={prop.icon} className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-sm font-semibold">{prop.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{prop.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA banner */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-card border border-line bg-surface px-6 py-12 text-center sm:px-12">
          <div
            className="pointer-events-none absolute inset-0 bg-grid opacity-30"
            aria-hidden="true"
          />
          <div className="relative">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {copy.ctaBannerHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted">{copy.ctaBannerText}</p>
            <Link
              href="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3.5 text-sm font-semibold text-primary-ink transition-all hover:brightness-110"
            >
              {copy.ctaBannerButton}
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
