import type { WpPage } from '@/lib/wp';

// SEO audits flag pages whose <title> and H1 are word for word the same.
// When they match:
//  - an H1 that ends in the brand suffix ("… | ZenFire") loses the suffix, so
//    the visible headline reads naturally and the title keeps the brand;
//  - otherwise the title gets the product's brand suffix.

const SUFFIX_HTML = /\s+(?:\||&#124;|&#x7c;|–|&#8211;|&ndash;|-)\s+Zen(?:Trades|Fire|HVAC|Plumbing|Electrical)\s*$/i;

function text(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;|&#038;/g, '&')
    .replace(/&quot;|&#8220;|&#8221;/g, '"')
    .replace(/&#0?39;|&rsquo;|&lsquo;|&#8217;|&#8216;|[’‘]/g, "'")
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#124;/g, '|')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    // Spacing is ignored: crawlers join "Alternatives:<br>Features" either way.
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function brandFor(path: string): string {
  const v = path.split('/')[1] ?? '';
  if (v === 'zenfire') return 'ZenFire';
  if (v === 'zenhvac' || v === 'hvac') return 'ZenHVAC';
  if (v === 'zenplumbing' || v === 'plumbing') return 'ZenPlumbing';
  if (v === 'zenelectrical' || v === 'zenelectrician' || v === 'electrical') return 'ZenElectrical';
  return 'ZenTrades';
}

export function separateTitleAndH1(page: WpPage, path: string): WpPage {
  const ti = page.head.findIndex((t) => t.tag === 'title');
  if (ti < 0) return page;
  const title = page.head[ti].inner ?? '';
  const want = text(title);
  if (!want) return page;

  let matched: { start: number; end: number; inner: string; open: string } | null = null;
  for (const m of page.body.matchAll(/(<h1\b[^>]*>)([\s\S]*?)<\/h1>/gi)) {
    if (text(m[2]) === want) {
      matched = { start: m.index!, end: m.index! + m[0].length, inner: m[2], open: m[1] };
      break;
    }
  }
  if (!matched) return page;

  // The H1 carries the brand suffix: drop it from the H1 (only when the suffix
  // is plain text at the end of the heading).
  if (SUFFIX_HTML.test(matched.inner)) {
    const inner = matched.inner.replace(SUFFIX_HTML, '');
    const body = page.body.slice(0, matched.start) + matched.open + inner + '</h1>' + page.body.slice(matched.end);
    return { ...page, body };
  }

  // Otherwise the title gets the brand.
  const head = page.head.slice();
  head[ti] = { ...head[ti], inner: `${title} | ${brandFor(path)}` };
  return { ...page, head };
}
