// Every "Book a demo" style button on a migrated WordPress page goes to the
// book-demo page of the page's product: /zenfire/book-demo on ZenFire pages,
// /zenhvac/book-demo on ZenHVAC pages and so on, /book-demo elsewhere.
//
// The old pages had demo buttons that only scrolled to a form further down
// (#demo, #book-demo, #demo1…), buttons with no link at all, links to the
// product's home page, to old domains (smartserv.io, zenfire.pro…), or to
// the generic /book-demo from a product page.

const VERTICALS: [RegExp, string][] = [
  [/^\/(zenfire|checklist)(\/|$)/, '/zenfire/book-demo'],
  [/^\/(zenhvac|hvac)(\/|$)/, '/zenhvac/book-demo'],
  [/^\/(zenplumbing|plumbing)(\/|$)/, '/zenplumbing/book-demo'],
  [/^\/(zenelectrical|electrical)(\/|$)/, '/zenelectrical/book-demo'],
];

export function demoPageFor(path: string): string {
  for (const [re, href] of VERTICALS) if (re.test(path)) return href;
  return '/book-demo';
}

// Button text that asks for a demo: "Book a Demo", "Request Demo",
// "Schedule your free ZenHVAC demo today", "GET DEMO", "a FREE demo"…
const ASKS_FOR_DEMO = /\b(book|schedule|request|get|start|claim)\b[\w\s'’-]{0,40}\bdemo\b|\bfree\s+(\w+\s+)?demo\b/i;

const PRODUCT_DEMO = /^\/zen(fire|hvac|plumbing|electrical)\/book-demo\/?$/;

function textOf(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
}

function localPath(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?zentrades\.pro/i, '').split(/[?#]/)[0];
}

// The link to keep, or null to use the page's demo page.
function keep(href: string | undefined, own: string): boolean {
  if (!href) return false;
  // Table-of-contents entries ("Questions to ask in a demo") and product tours.
  if (/^#s\d/.test(href) || /supademo\.com/.test(href)) return true;
  const path = localPath(href);
  if (/\/wdec\/book-demo\/?$/.test(path)) return true; // event demo pages
  if (path.replace(/\/$/, '') === own) return true;
  // A ZenTrades page may point to a product's demo page (an HVAC case study
  // to /zenhvac/book-demo); a product page always uses its own.
  return own === '/book-demo' && PRODUCT_DEMO.test(path);
}

export function applyDemoLinks(body: string, path: string): string {
  const own = demoPageFor(path);
  return body.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (whole, attrs: string, inner: string) => {
    const text = textOf(inner);
    if (!text || text.length > 70 || !ASKS_FOR_DEMO.test(text)) return whole;
    const m = attrs.match(/\shref\s*=\s*("([^"]*)"|'([^']*)')/i);
    const href = m ? (m[2] ?? m[3]) : undefined;
    if (keep(href, own)) return whole;
    // Elementor popup triggers open the demo form in place; send them to the page.
    const rest = (m ? attrs.replace(m[0], '') : attrs).replace(/\s(target|rel)\s*=\s*("[^"]*"|'[^']*')/gi, '');
    return `<a href="${own}"${rest}>${inner}</a>`;
  });
}
