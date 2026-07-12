import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  formatPrice,
  getCategory,
  getCopy,
  getProduct,
  getProducts,
  getRelatedProducts,
  getSiteMeta,
  productPath,
} from '@/lib/store';
import { breadcrumbJsonLd, metaDescription, productJsonLd } from '@/lib/seo';
import ProductGallery from '@/components/ProductGallery';
import AddToCartButton from '@/components/AddToCartButton';
import ProductCard from '@/components/ProductCard';
import SectionTag from '@/components/SectionTag';
import JsonLd from '@/components/JsonLd';
import Icon from '@/components/Icons';

export function generateStaticParams() {
  return getProducts().map((p) => ({ category: p.category, slug: p.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: metaDescription(product.description),
    alternates: { canonical: productPath(product) },
    openGraph: {
      title: product.name,
      description: metaDescription(product.description),
      images: [{ url: product.images[0].src, width: 800, height: 800, alt: product.images[0].alt }],
    },
  };
}

export default async function ProductPage({ params }) {
  const { category, slug } = await params;
  const product = getProduct(slug);
  if (!product || product.category !== category) notFound();

  const meta = getSiteMeta();
  const copy = getCopy('product');
  const common = meta.copy.common;
  const cat = getCategory(product.category);
  const related = getRelatedProducts(product, 3);

  const crumbs = breadcrumbJsonLd([
    { name: common.home, path: '/' },
    { name: meta.copy.shop.metaTitle, path: '/shop' },
    { name: cat.name, path: `/shop/${cat.slug}` },
    { name: product.name, path: productPath(product) },
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={productJsonLd(product)} />
      <JsonLd data={crumbs} />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="font-mono text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/shop" className="transition-colors hover:text-ink">
              {meta.copy.shop.metaTitle}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/shop/${cat.slug}`} className="transition-colors hover:text-ink">
              {cat.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-accent">
            {product.sku}
          </li>
        </ol>
      </nav>

      <article className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-start">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            {cat.name} · {product.sku}
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-3">
            <p className="font-mono text-2xl font-semibold text-primary">
              {formatPrice(product.price)}
            </p>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider ${
                product.inStock
                  ? 'border-accent/50 text-accent'
                  : 'border-line text-muted'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  product.inStock ? 'bg-accent' : 'bg-muted'
                }`}
                aria-hidden="true"
              />
              {product.inStock ? common.inStock : common.outOfStock}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-muted">{product.description}</p>

          <div className="mt-7">
            <AddToCartButton product={product} />
          </div>

          <p className="mt-4 flex items-center gap-2 font-mono text-xs text-muted">
            <Icon name="truck" className="h-4 w-4 text-accent" />
            {copy.shippingNote}
          </p>

          {/* Specifications */}
          <section className="mt-9" aria-label={copy.specsHeading}>
            <SectionTag>{copy.specsHeading}</SectionTag>
            <dl className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
              {Object.entries(product.specs).map(([key, value]) => (
                <div
                  key={key}
                  className="grid grid-cols-[40%_1fr] gap-3 px-4 py-2.5 text-sm"
                >
                  <dt className="text-muted">{key}</dt>
                  <dd className="font-mono text-[13px]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </article>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16" aria-label={copy.relatedHeading}>
          <SectionTag>{copy.relatedHeading}</SectionTag>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
