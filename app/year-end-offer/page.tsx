import type { Metadata } from 'next';
import { SITE_ICONS } from '@/lib/tracking';
import { loadPage, SITE_URL } from '@/lib/wp';
import { chromeFromBody, renderFooter, renderNav } from '@/lib/chrome';
import YearEndOffer from '@/components/redesign/YearEndOffer';

// Year-end offer 2026 campaign page (Claude Design export, converted to
// components/redesign/YearEndOffer.jsx). The design's own header and footer are
// replaced by the ZenTrades site navigation and footer (lib/chrome.ts).
const PATH = '/year-end-offer';
const TITLE = 'Year-End Offer: 50% Off Your First Months | ZenTrades';
const DESCRIPTION =
  'Our year-end offer: sign before Dec 25 for 50% off your first 5 months of ZenTrades, or before Jan 10 for 3 months. Book a demo for a quote.';
const FONTS =
  'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..800;1,400..800&family=Pinyon+Script&family=Jost:wght@400;500;600&display=swap';

export const metadata: Metadata = {
  icons: SITE_ICONS,
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL + PATH },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', url: SITE_URL + PATH, title: TITLE, description: DESCRIPTION, siteName: 'ZenTrades' },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

// The design's global styles, scoped to the page so they don't restyle the
// site navigation and footer.
const PAGE_CSS = `body { margin: 0; background: #F4EBDC; overflow-x: hidden; }
html { scroll-behavior: smooth; }
.zt-rd { position: relative; isolation: isolate; overflow-x: clip; color: #1D1813; font-family: 'Jost', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
/* Paper grain over the page (the design put it over the whole window; here it stays off the site nav and footer). */
.zt-rd::after { content:'';position:absolute;inset:0;pointer-events:none;z-index:50;opacity:.42;mix-blend-mode:multiply;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32  0 0 0 0 .25  0 0 0 0 .18  0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E") }
.zt-rd a { color: #B3302B; text-decoration: none; }
.zt-rd a:hover { color: #7E1E1A; }
.zt-rd ::selection { background: #E9CF8E; color: #1D1813; }
.zt-rd input, .zt-rd select, .zt-rd button { font-family: inherit; }
@media (prefers-reduced-motion: reduce) { .zt-rd * { animation-duration: 0s !important; animation-iteration-count: 1 !important; } }
`;

export default function Page() {
  // ZenTrades (home page) navigation and footer.
  const home = loadPage('/');
  const chrome = home ? chromeFromBody(home.body, '/') : null;
  const links = chrome?.links ?? {};

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={FONTS} />
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      {chrome && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: renderNav(chrome.nav, PATH) }} />}
      <YearEndOffer links={links} />
      {chrome && <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: renderFooter(chrome.links, chrome.vertical) }} />}
    </>
  );
}
