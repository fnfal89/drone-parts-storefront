import { getCopy } from '@/lib/store';
import SectionTag from '@/components/SectionTag';

export function generateMetadata() {
  const copy = getCopy('about');
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: { canonical: '/about' },
  };
}

export default function AboutPage() {
  const copy = getCopy('about');

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionTag>{copy.tag}</SectionTag>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {copy.heading}
      </h1>

      <div className="mt-7 space-y-5">
        {copy.paragraphs.map((paragraph, i) => (
          <p key={i} className="text-[15px] leading-relaxed text-muted">
            {paragraph}
          </p>
        ))}
      </div>

      <dl className="mt-10 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {copy.stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-card border border-line bg-surface px-5 py-6"
          >
            <dd className="font-mono text-2xl font-semibold text-primary">{stat.value}</dd>
            <dt className="mt-1 text-sm text-muted">{stat.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
