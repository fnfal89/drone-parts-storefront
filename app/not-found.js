import Link from 'next/link';
import { getCopy } from '@/lib/store';
import SectionTag from '@/components/SectionTag';
import Icon from '@/components/Icons';

export default function NotFound() {
  const copy = getCopy('notFound');

  return (
    <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-5xl font-semibold text-line" aria-hidden="true">
        404
      </p>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">{copy.heading}</h1>
      <p className="mx-auto mt-3 max-w-sm text-sm text-muted">{copy.text}</p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3.5 text-sm font-semibold text-primary-ink transition-all hover:brightness-110"
      >
        {copy.cta}
        <Icon name="arrowRight" className="h-4 w-4" />
      </Link>
    </section>
  );
}
