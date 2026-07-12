/**
 * POST /api/webhooks/stripe
 *
 * Receives Stripe events and confirms orders. Signature verification uses the
 * RAW request body — do not JSON-parse before constructEvent.
 *
 * Local testing:
 *   stripe listen --forward-to localhost:3000/api/webhooks/stripe
 *   → copy the printed whsec_... into STRIPE_WEBHOOK_SECRET
 *
 * Production (Vercel):
 *   Stripe Dashboard → Developers → Webhooks → Add endpoint
 *   URL:    https://YOUR-DOMAIN/api/webhooks/stripe
 *   Events: checkout.session.completed (+ async_payment_succeeded / _failed)
 *   ▶ DROP IN THE ENDPOINT'S SIGNING SECRET as STRIPE_WEBHOOK_SECRET in Vercel.
 */
import Stripe from 'stripe';

export const runtime = 'nodejs';

export async function POST(req) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secretKey || !webhookSecret) {
    return new Response('Webhook is not configured.', { status: 500 });
  }

  const stripe = new Stripe(secretKey);
  const payload = await req.text(); // raw body — required for verification
  const signature = req.headers.get('stripe-signature');

  let event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err?.message);
    return new Response(`Webhook Error: ${err?.message}`, { status: 400 });
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const session = event.data.object;

      // Payment methods like bank debits complete asynchronously — only
      // fulfill once the payment has actually settled.
      if (session.payment_status === 'paid') {
        /*
         * ── FULFILLMENT HOOK ────────────────────────────────────────────
         * This is where a real store would:
         *   • persist the order (session.id, session.metadata.cart,
         *     session.customer_details, session.amount_total) to a database
         *   • send a confirmation email
         *   • decrement inventory / notify the warehouse
         * Keep this handler fast and idempotent (Stripe retries on non-2xx;
         * the same event can arrive more than once).
         */
        console.log(
          `✔ Order confirmed — session=${session.id}` +
            ` email=${session.customer_details?.email ?? 'n/a'}` +
            ` total=${session.amount_total} ${session.currency}` +
            ` cart=${session.metadata?.cart ?? ''}`
        );
      }
      break;
    }

    case 'checkout.session.async_payment_failed': {
      const session = event.data.object;
      console.warn(`✘ Async payment failed — session=${session.id}`);
      // Notify the customer / release reserved inventory here.
      break;
    }

    default:
      // Unhandled event types are acknowledged so Stripe stops retrying.
      break;
  }

  return Response.json({ received: true });
}
