import { getCopy } from '@/lib/store';
import SectionTag from '@/components/SectionTag';
import Icon from '@/components/Icons';

export function generateMetadata() {
  const copy = getCopy('contact');
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: { canonical: '/contact' },
  };
}

export default function ContactPage() {
  const copy = getCopy('contact');

  const cards = [
    {
      icon: 'mail',
      label: copy.emailLabel,
      value: copy.email,
      note: copy.emailNote,
      href: `mailto:${copy.email}`,
    },
    {
      icon: 'phone',
      label: copy.phoneLabel,
      value: copy.phone,
      note: copy.phoneNote,
      href: `tel:${copy.phone.replace(/[^+\d]/g, '')}`,
    },
    {
      icon: 'pin',
      label: copy.addressLabel,
      value: copy.address,
      note: copy.addressNote,
      href: null,
    },
  ];

  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionTag>{copy.tag}</SectionTag>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
        {copy.heading}
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{copy.sub}</p>

      <a
        href={`mailto:${copy.email}`}
        className="mt-7 inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3.5 text-sm font-semibold text-primary-ink transition-all hover:brightness-110"
      >
        <Icon name="mail" className="h-4 w-4" />
        {copy.emailCta}
      </a>

      <ul className="mt-10 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {cards.map((card) => (
          <li
            key={card.label}
            className="rounded-card border border-line bg-surface p-5"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-card border border-line bg-raised text-primary">
              <Icon name={card.icon} className="h-4.5 w-4.5" />
            </span>
            <h2 className="mt-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              {card.label}
            </h2>
            {card.href ? (
              <a
                href={card.href}
                className="mt-1 block break-words text-sm font-medium transition-colors hover:text-primary"
              >
                {card.value}
              </a>
            ) : (
              <p className="mt-1 text-sm font-medium">{card.value}</p>
            )}
            <p className="mt-1.5 text-xs text-muted">{card.note}</p>
          </li>
        ))}
      </ul>

      {copy.social?.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {copy.social.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                className="inline-flex items-center rounded-full border border-line bg-surface px-4 py-1.5 font-mono text-xs text-muted transition-colors hover:border-primary/60 hover:text-ink"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
