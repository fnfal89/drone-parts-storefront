import { getCopy, getProducts } from '@/lib/store';
import CategoryChips from '@/components/CategoryChips';
import ShopGrid from '@/components/ShopGrid';
import SectionTag from '@/components/SectionTag';

export function generateMetadata() {
  const copy = getCopy('shop');
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: { canonical: '/shop' },
  };
}

export default function ShopPage() {
  const copy = getCopy('shop');
  const products = getProducts();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTag>{copy.metaTitle}</SectionTag>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {copy.heading}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{copy.sub}</p>

      <div className="mt-8">
        <CategoryChips active={null} />
      </div>

      <div className="mt-6">
        <ShopGrid products={products} />
      </div>
    </section>
  );
}
