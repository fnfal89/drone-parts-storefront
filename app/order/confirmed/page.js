import Link from 'next/link';
import Stripe from 'stripe';
import { getCopy, getSiteMeta } from '@/lib/store';
import SectionTag from '@/components/SectionTag';
import Icon from '@/components/Icons';

export function generateMetadata() {
  const copy = getCopy('order');
  return {
    title: copy.metaTitle,
    robots: { index: false, follow: false },
  };
}

/**
 * Success URL target for Stripe Checkout
 * (/order/confirmed?session_id={CHECKOUT_SESSION_ID}).
 * Retrieves the session server-side to render a receipt-style summary; if
 * retrieval fails for any reason, a generic confirmation still renders.
 */
export default async function OrderConfirmedPage({ searchParams }) {
  const copy = getCopy('order');
  const meta = getSiteMeta();
  const { session_id: sessionId } = await searchParams;

  let order = null;
  if (sessionId && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['line_items'],
      });
      order = {
        email: session.customer_details?.email ?? null,
        currency: (session.currency || meta.currency).toUpperCase(),
        total: session.amount_total,
        items: (session.line_items?.data ?? []).map((li) => ({
          name: li.description,
          qty: li.quantity,
          amount: li.amount_total,
        })),
      };
    } catch (err) {
      console.error('Could not retrieve checkout session:', err?.message);
    }
  }

  const money = (cents, currency) =>
    new Intl.NumberFormat(meta.locale, { style: 'currency', currency }).format(
      (cents ?? 0) / 100
    );

  return (
    <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionTag>{copy.metaTitle}</SectionTag>

      <div className="mt-6 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card border border-accent/50 text-accent">
          <Icon name="check" className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{copy.heading}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{copy.message}</p>
        </div>
      </div>

      {order ? (
        <div className="mt-8 rounded-card border border-line bg-surface">
          <h2 className="border-b border-line px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            {copy.summaryHeading}
          </h2>
          <ul className="divide-y divide-line">
            {order.items.map((item, i) => (
              <li key={i} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-mono text-muted">{item.qty}× </span>
                  {item.name}
                </span>
                <span className="font-mono">{money(item.amount, order.currency)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line px-5 py-4">
            <span className="text-sm text-muted">{copy.totalLabel}</span>
            <span className="font-mono text-lg font-semibold text-primary">
              {money(order.total, order.currency)}
            </span>
          </div>
          {order.email && (
            <p className="border-t border-line px-5 py-3 font-mono text-xs text-muted">
              {copy.emailLabel}: {order.email}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-8 rounded-card border border-line bg-surface px-5 py-4 text-sm text-muted">
          {copy.fallbackText}
        </p>
      )}

      <Link
        href="/shop"
        className="mt-8 inline-flex items-center gap-2 rounded-card bg-primary px-6 py-3.5 text-sm font-semibold text-primary-ink transition-all hover:brightness-110"
      >
        {copy.continueButton}
        <Icon name="arrowRight" className="h-4 w-4" />
      </Link>
    </section>
  );
}
