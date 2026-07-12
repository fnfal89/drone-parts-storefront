import { Archivo, Instrument_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { getSiteMeta, getSiteUrl } from '@/lib/store';
import { orgJsonLd, websiteJsonLd } from '@/lib/seo';
import { CartProvider } from '@/components/cart-context';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';

/*
 * Fonts are the one aesthetic choice that lives in code (next/font requires
 * static imports). Swap the three imports below to re-voice the type system;
 * everything else — colors, copy, products — comes from data/store.json.
 */
const display = Archivo({
  subsets: ['latin'],
  variable: '--font-display-src',
  weight: ['600', '700', '800'],
});
const body = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-body-src',
  weight: ['400', '500', '600'],
});
const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-mono-src',
  weight: ['400', '500', '600'],
});

export async function generateMetadata() {
  const meta = getSiteMeta();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: `${meta.brandName} — ${meta.tagline}`,
      template: `%s | ${meta.brandName}`,
    },
    description: meta.description,
    openGraph: {
      type: 'website',
      siteName: meta.brandName,
      title: `${meta.brandName} — ${meta.tagline}`,
      description: meta.description,
      images: [{ url: meta.ogImage, width: 1200, height: 630, alt: meta.brandName }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${meta.brandName} — ${meta.tagline}`,
      description: meta.description,
      images: [meta.ogImage],
    },
  };
}

export function generateViewport() {
  const meta = getSiteMeta();
  return {
    width: 'device-width',
    initialScale: 1,
    themeColor: meta.theme.colors.background,
  };
}

/** Serialize store.json theme values into CSS variables consumed by globals.css. */
function themeStyle(meta) {
  const c = meta.theme.colors;
  return [
    ':root{',
    `--sj-canvas:${c.background};`,
    `--sj-surface:${c.surface};`,
    `--sj-raised:${c.surfaceRaised};`,
    `--sj-line:${c.border};`,
    `--sj-ink:${c.text};`,
    `--sj-muted:${c.textMuted};`,
    `--sj-primary:${c.primary};`,
    `--sj-primary-ink:${c.primaryContrast};`,
    `--sj-accent:${c.accent};`,
    `--sj-radius:${meta.theme.radius};`,
    '}',
  ].join('');
}

export default function RootLayout({ children }) {
  const meta = getSiteMeta();
  const common = meta.copy.common;

  return (
    <html
      lang={meta.lang}
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <head>
        <style id="store-theme">{themeStyle(meta)}</style>
      </head>
      <body className="bg-canvas font-body text-ink antialiased">
        <JsonLd data={orgJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <CartProvider>
          <a
            href="#main"
            className="sr-only rounded-card bg-primary px-4 py-2 font-mono text-sm text-primary-ink focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]"
          >
            {common.skipToContent}
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
