import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { TRACKING_BODY, TRACKING_HEAD } from '@/lib/tracking';

// Content crawled from the WordPress site by scripts/crawl.mjs.
const DATA_DIR = path.join(process.cwd(), 'data');

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://zentrades.pro').replace(/\/$/, '');

export type HeadTag = {
  tag: string;
  attrs: Record<string, string>;
  inner: string;
};

export type WpPage = {
  path: string;
  type: string;
  lang: string;
  htmlAttrs: Record<string, string>;
  bodyAttrs: Record<string, string>;
  head: HeadTag[];
  body: string;
  title: string;
  robots: string;
};

export type ManifestEntry = {
  file: string;
  type: 'home' | 'page' | 'post' | 'category' | 'post_tag';
  modified: string | null;
  title: string;
  noindex: boolean;
};

let manifest: Record<string, ManifestEntry> | undefined;

export function getManifest(): Record<string, ManifestEntry> {
  manifest ??= JSON.parse(readFileSync(path.join(DATA_DIR, 'manifest.json'), 'utf8'));
  return manifest!;
}

// Page files are stored gzipped (<file>.json.gz) to keep the repository small.
// WordPress printed one script URL (the Custom CSS & JS plugin's) without a
// scheme, so the crawl left it pointing at the local copy; make it relative.
// Browsers otherwise ask visitors for local network access on every page.
function readJson(file: string) {
  const gz = file + '.gz';
  const text = existsSync(gz) ? gunzipSync(readFileSync(gz)).toString('utf8') : readFileSync(file, 'utf8');
  return JSON.parse(text.replaceAll('//localhost:8080/', '/'));
}

export function loadPage(pathname: string): WpPage | null {
  const entry = getManifest()[pathname];
  if (!entry) return null;
  return withoutWpClarity(readJson(path.join(DATA_DIR, 'pages', entry.file)));
}

// Clarity is loaded for every page from lib/tracking.ts; drop the copy All in
// One SEO printed into the WordPress heads so it doesn't load twice.
function withoutWpClarity(page: WpPage): WpPage {
  return { ...page, head: page.head.filter((t) => !(t.tag === 'script' && t.inner.includes('clarity.ms/tag/'))) };
}

export function loadNotFoundPage(): WpPage {
  return withoutWpClarity(readJson(path.join(DATA_DIR, '404.json')));
}

// Head tags were saved with a placeholder for the site origin so canonical
// URLs, Open Graph tags and JSON-LD point at whichever domain this deploys to.
export function withSiteUrl(s: string): string {
  return s.replaceAll('__SITE_URL__', SITE_URL);
}

// Attribute values are stored exactly as WordPress printed them (entities
// still encoded), so only the delimiting quote needs escaping.
function attrsToString(attrs: Record<string, string>): string {
  return Object.entries(attrs)
    .map(([k, v]) => (v === '' ? ` ${k}` : ` ${k}="${v.replaceAll('"', '&quot;')}"`))
    .join('');
}

const VOID_TAGS = new Set(['meta', 'link', 'base']);

// Stylesheets that don't need to hold up the first paint: Google Fonts (text
// shows in a fallback font meanwhile; they use display=swap anyway) and icon
// fonts (Elementor draws most icons as inline SVG).
const NON_BLOCKING_CSS =
  /^https:\/\/fonts\.googleapis\.com\/|\/(font-awesome\/css\/[^/]+|eicons\/css\/elementor-icons\.min|happy-elementor-addons\/assets\/fonts\/(style\.min|huge-icons\/huge-icons\.min))\.css/;

function headTagToString({ tag, attrs, inner }: HeadTag): string {
  if (tag === 'link' && attrs.rel === 'stylesheet' && NON_BLOCKING_CSS.test(attrs.href ?? '')) {
    // Loads as print-only (not render-blocking), then switches to all media.
    const lazy = { ...attrs, media: 'print', onload: "this.media='all'" };
    return `<link${attrsToString(lazy)}><noscript><link${attrsToString(attrs)}></noscript>`;
  }
  const open = `<${tag}${attrsToString(attrs)}>`;
  return VOID_TAGS.has(tag) ? open : `${open}${inner}</${tag}>`;
}

export function renderDocument(page: WpPage): string {
  const head = page.head.map(headTagToString).join('\n');
  return withSiteUrl(
    `<!DOCTYPE html>\n<html${attrsToString(page.htmlAttrs)}>\n<head>\n<meta charset="UTF-8">\n${TRACKING_HEAD}\n${head}\n</head>\n` +
      `<body${attrsToString(page.bodyAttrs)}>${TRACKING_BODY}${page.body}</body>\n</html>\n`,
  );
}
