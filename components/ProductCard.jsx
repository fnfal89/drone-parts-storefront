import Link from 'next/link';
import Image from 'next/image';
import { formatPrice, getCategory, getSiteMeta, productPath } from '@/lib/store';

/**
 * Catalog card. The corner SKU tag mirrors the silkscreen "reference
 * designator" motif — its value comes from product.sku in store.json.
 */
export default function ProductCard({ product }) {
  const common = getSiteMeta().copy.common;
  const category = getCategory(product.category);
  const image = product.images[0];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60">
      <div className="relative aspect-square border-b border-line bg-raised">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute left-2.5 top-2.5 rounded-sm bg-canvas/80 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-accent backdrop-blur-sm">
          {product.sku}
        </span>
        {!product.inStock && (
          <span className="absolute right-2.5 top-2.5 rounded-sm bg-canvas/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted backdrop-blur-sm">
            {common.outOfStock}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          {category ? category.name : product.category}
        </p>
        <h3 className="font-display text-[15px] font-semibold leading-snug">
          <Link href={productPath(product)} className="focus:outline-none">
            {/* Stretched link: the whole card is clickable */}
            <span className="absolute inset-0" aria-hidden="true" />
            {product.name}
          </Link>
        </h3>
        <p className="mt-auto pt-1 font-mono text-sm font-medium text-primary">
          {formatPrice(product.price)}
        </p>
      </div>
    </article>
  );
}
