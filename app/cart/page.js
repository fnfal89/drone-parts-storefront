import { getCopy } from '@/lib/store';
import CartView from '@/components/CartView';
import SectionTag from '@/components/SectionTag';

export function generateMetadata() {
  const copy = getCopy('cart');
  return {
    title: copy.metaTitle,
    robots: { index: false, follow: false },
  };
}

export default function CartPage() {
  const copy = getCopy('cart');

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionTag>{copy.metaTitle}</SectionTag>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {copy.heading}
      </h1>
      <div className="mt-8">
        <CartView />
      </div>
    </section>
  );
}
