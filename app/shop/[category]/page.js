import { notFound } from 'next/navigation';
import {
  getCategories,
  getCategory,
  getCopy,
  getProductsByCategory,
  getSiteMeta,
} from '@/lib/store';
import { breadcrumbJsonLd, metaDescription } from '@/lib/seo';
import CategoryChips from '@/components/CategoryChips';
import ShopGrid from '@/components/ShopGrid';
import SectionTag from '@/components/SectionTag';
import JsonLd from '@/components/JsonLd';

export function generateStaticParams() {
  return getCategories().map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) return {};
  return {
    title: cat.name,
    description: metaDescription(cat.description),
    alternates: { canonical: `/shop/${cat.slug}` },
  };
}

export default async function CategoryPage({ params }) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();

  const meta = getSiteMeta();
  const shopCopy = getCopy('shop');
  const products = getProductsByCategory(cat.slug);

  const crumbs = breadcrumbJsonLd([
    { name: meta.copy.common.home, path: '/' },
    { name: shopCopy.metaTitle, path: '/shop' },
    { name: cat.name, path: `/shop/${cat.slug}` },
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={crumbs} />
      <SectionTag>{shopCopy.metaTitle}</SectionTag>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {cat.name}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{cat.description}</p>

      <div className="mt-8">
        <CategoryChips active={cat.slug} />
      </div>

      <div className="mt-6">
        <ShopGrid products={products} />
      </div>
    </section>
  );
}
