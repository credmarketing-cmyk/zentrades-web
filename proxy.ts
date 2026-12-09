import { NextResponse, type NextRequest } from 'next/server';
import wpIds from '@/data/wp-ids.json';
import wpRedirects from '@/data/redirects.json';
import crawlRedirects from '@/data/crawl-redirects.json';

const pageById = wpIds as Record<string, string>;

// The site's redirects (also in next.config.ts), by source path. Used to send
// a URL with a trailing slash or capitals (/zenfire/blog-egress-door/) straight
// to the final page in one redirect instead of a chain of two or three, which
// Google reports as a redirect error.
type Rule = { source: string; destination: string; permanent: boolean; regex?: boolean };
const redirectTo = new Map<string, { to: string; status: 301 | 302 }>();
for (const r of [...(wpRedirects as Rule[]), ...(crawlRedirects as Rule[])]) {
  if (r.regex || r.source === r.destination) continue;
  const key = r.source.toLowerCase().replace(/(.)\/+$/, '$1');
  if (!redirectTo.has(key)) redirectTo.set(key, { to: r.destination, status: r.permanent ? 301 : 302 });
}

const GONE_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Page removed – ZenTrades</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;background:#fff;color:#010101;text-align:center;padding:24px}h1{font-size:clamp(28px,4vw,44px);letter-spacing:-.03em;margin:0 0 12px}p{color:#5E5853;margin:0 0 28px;font-size:17px}a{display:inline-block;background:#010101;color:#fff;text-decoration:none;padding:14px 24px;border-radius:12px;font-weight:600}a:hover{background:#EE5566}</style></head>
<body><main><h1>This page has been removed</h1><p>The page you’re looking for no longer exists.</p><a href="/">Go to ZenTrades</a></main></body></html>`;

// Spam pages injected while the old WordPress site was hacked (casino
// "games", fake authors, random /word/word/xxxxxxxxxxxxxxx.htm pages). They
// never existed on the real site; 410 Gone gets them dropped from Google
// faster than a 404.
const SPAM = [/^\/(en\/)?games?\//i, /^\/author\/(w88kyc|ww88)(\/|$)/i, /^\/[a-z]+\/[a-z]+\/[a-z0-9]{12,20}\.htm$/i];

function gone() {
  return new NextResponse(GONE_HTML, {
    status: 410,
    headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'public, max-age=3600' },
  });
}

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  if (SPAM.some((re) => re.test(pathname))) return gone();

  // WordPress shortlinks (/?p=9704, /?page_id=…, /?attachment_id=…) used to
  // redirect to the post. Here they would just show the homepage, so Google
  // indexed them as copies of it. Send each to its page (data/wp-ids.json,
  // from the pages' shortlink tags); unknown or deleted IDs are gone (410).
  if (pathname === '/') {
    const id = searchParams.get('p') ?? searchParams.get('page_id') ?? searchParams.get('attachment_id');
    if (id !== null) {
      const target = /^\d+$/.test(id) ? pageById[id] : undefined;
      const url = request.nextUrl.clone();
      url.search = '';
      if (target) {
        url.pathname = target;
        return NextResponse.redirect(url, 301);
      }
      // Spam posts injected while the old WordPress site was hacked live on
      // in Google's index under these URLs: 410 Gone + noindex gets them
      // dropped faster than a 404.
      return gone();
    }
    return NextResponse.next();
  }

  // Page URLs are lowercase with no trailing slash, but links and typed URLs
  // often aren't (/zenHVAC/, /ZenFire/blog/…, WordPress-style /pricing/).
  // Send them to the clean URL, or, if that URL is itself redirected, straight
  // to where it redirects, so it is always one hop. Files keep their case
  // (uploads, /NFPA.xml): the matcher skips asset folders and anything with an
  // extension.
  const clean = pathname.length > 1 ? pathname.toLowerCase().replace(/\/+$/, '') || '/' : pathname;
  const rule = redirectTo.get(clean);
  if (clean === pathname && !rule) return NextResponse.next();
  // A plain URL, not a clone of nextUrl: the clone re-adds the trailing slash.
  const to = rule ? rule.to : clean;
  const url = /^https?:\/\//.test(to) ? new URL(to) : new URL(to + (to.includes('?') ? '' : search), request.nextUrl.origin);
  return NextResponse.redirect(url, rule ? rule.status : 301);
}

export const config = {
  // The homepage (for shortlinks), paths with a capital letter or a trailing
  // slash outside asset folders and files, and the spam URL patterns.
  matcher: ['/', '/((?!_next/|api/|wp-content/|wp-includes/|wp-admin/|redesign/)(?=[^.]*[A-Z])[^.]*)', '/((?!_next/|api/|wp-content/|wp-includes/|wp-admin/|redesign/)[^.]*/)', '/((?:en/)?games?/.*)', '/author/:path*', '/:a/:b/:file([A-Za-z0-9]+\\.htm)'],
};
