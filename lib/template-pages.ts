// Data for the redesigned template pages (/<vertical>/templates/<slug>).
// The article text comes from each page's WordPress content, so every
// template keeps its own copy; the layout is the shared TemplateDesign.
import * as cheerio from 'cheerio';
import { loadPage } from '@/lib/wp';

type Trade = 'Fire' | 'HVAC' | 'Plumbing' | 'Electrical' | 'Water damage';
type Kind = 'price' | 'bid' | 'estimate' | 'proposal' | 'invoice' | 'agreement' | 'work' | 'inspection';

// [path, card title, trade, kind, HubSpot form the old page used]
const TEMPLATES: [string, string, Trade, Kind, string][] = [
  ['/zenfire/templates/flat-rate-fire-systems-price-list-template', 'Flat-rate fire systems price list template', 'Fire', 'price', '83c093b8-d0ac-4df5-b219-1c8a63956493'],
  ['/zenfire/templates/fire-systems-inspection-estimate-template', 'Fire systems inspection estimate template', 'Fire', 'estimate', '0b20de71-7ce3-48da-857b-1e3a9685da3f'],
  ['/zenfire/templates/fire-systems-inspection-invoice-template', 'Fire systems inspection invoice template', 'Fire', 'invoice', '9beea70d-c8fb-40a5-a652-aaf85d9bf017'],
  ['/zenfire/templates/fire-inspection-work-order-template', 'Fire inspection work order template', 'Fire', 'work', '13dc4a37-e09f-4a27-aef5-e24137116271'],
  ['/zenfire/templates/fire-safety-equipment-inspections', 'Fire safety equipment inspection template', 'Fire', 'inspection', 'e4bec33b-0b8a-46cf-9162-9c3feb0d3104'],
  ['/zenhvac/templates/flat-rate-hvac-price-list-template', 'Flat-rate HVAC price list template', 'HVAC', 'price', '9b3d5a7e-7a96-47cc-9f5c-4110dcb6307d'],
  ['/zenhvac/templates/hvac-bid-template', 'HVAC bid template for your HVAC business', 'HVAC', 'bid', 'fff082e9-2aea-433f-bbef-b6a47a64849e'],
  ['/zenhvac/templates/hvac-estimate-template', 'HVAC estimate template', 'HVAC', 'estimate', '64b8b366-d1da-45a6-9cd6-f1b12e5e4f52'],
  ['/zenhvac/templates/hvac-proposal-template', 'HVAC proposal template', 'HVAC', 'proposal', '5962fb20-356e-4579-8333-0cefc66fd3eb'],
  ['/zenhvac/templates/hvac-invoice-template', 'HVAC invoice template', 'HVAC', 'invoice', '070e2edd-e410-43c9-8cdc-fe5d8b0e50ca'],
  ['/zenhvac/templates/hvac-service-agreement', 'HVAC service agreement template', 'HVAC', 'agreement', '143a769c-a2e0-464f-80ee-2044fd1606f1'],
  ['/zenplumbing/templates/flat-rate-plumbing-price-list-template', 'Flat-rate plumbing price list template', 'Plumbing', 'price', '92400433-6d0d-46c1-b39a-666e50efd326'],
  ['/zenplumbing/templates/plumbing-bid-template', 'Plumbing bid template for your plumbing business', 'Plumbing', 'bid', 'e3ab0301-ba11-493a-a4e7-b61dfbaca277'],
  ['/zenplumbing/templates/plumbing-estimate-template', 'Plumbing estimate template', 'Plumbing', 'estimate', 'c092f2ba-2452-4dc8-a710-15f00d587474'],
  ['/zenplumbing/templates/plumbing-proposal-template', 'Plumbing proposal template', 'Plumbing', 'proposal', 'f90d4a89-cec6-40cf-a8d2-36613b32d760'],
  ['/zenplumbing/templates/plumbing-invoice-template', 'Plumbing invoice template', 'Plumbing', 'invoice', '5436bb0b-b607-4f60-9968-8927558d217b'],
  ['/zenplumbing/templates/plumbing-service-agreement-template', 'Plumbing service agreement template', 'Plumbing', 'agreement', 'd905a20f-5752-4efc-85f6-f305a14fdaf5'],
  ['/zenelectrical/templates/electrical-price-list-template', 'Flat-rate electrical price list template', 'Electrical', 'price', 'b6f1942e-d553-49d8-ac09-fce119aa1c3e'],
  ['/zenelectrical/templates/electrical-bid-template', 'Electrical bid template for your electrical business', 'Electrical', 'bid', 'e8362d75-9c76-4953-af9c-73a0e2abb175'],
  ['/zenelectrical/templates/electrical-proposal-template', 'Electrical proposal template', 'Electrical', 'proposal', 'd927f88e-ba60-4f31-b303-695e94091990'],
  ['/zenelectrical/templates/electrical-invoice-template', 'Electrical invoice template', 'Electrical', 'invoice', '1aad904b-05d3-45b5-9c00-08ddbd368b93'],
  ['/zenelectrical/templates/electrical-service-agreement-template', 'Electrical service agreement template', 'Electrical', 'agreement', '2cca66e1-a624-4d11-bd37-c7caef629c1e'],
  ['/zenelectrical/templates/water-damage-estimate-template', 'Water damage estimate template', 'Water damage', 'estimate', 'c41144f2-5131-478a-8fbd-d0590f4b9f1f'],
];

const KIND: Record<Kind, { name: string; phrase: string; sub: string; cols: [string, string]; foot: string; badge: string; desc: string }> = {
  price: { name: 'Price list', phrase: 'price list template', sub: 'FLAT-RATE · EFFECTIVE DATE ____', cols: ['SERVICE', 'FLAT RATE'], foot: 'PRICES VALID FOR 12 MONTHS · ____', badge: 'Add your services and rates', desc: 'Save time during estimating with a ready-made flat-rate price list.' },
  bid: { name: 'Bid', phrase: 'bid template', sub: 'BID NO. ____ · DATE ____', cols: ['SCOPE', 'PRICE'], foot: 'BID VALID FOR 30 DAYS · ____', badge: 'Add your scope and price', desc: 'Win more work with a ready-made bid proposal template.' },
  estimate: { name: 'Estimate', phrase: 'estimate template', sub: 'ESTIMATE NO. ____ · DATE ____', cols: ['ITEM', 'AMOUNT'], foot: 'TOTAL · $ ____', badge: 'Add line items and totals', desc: 'Send clear, accurate estimates with a ready-made template.' },
  proposal: { name: 'Proposal', phrase: 'proposal template', sub: 'PROPOSAL NO. ____ · DATE ____', cols: ['OPTION', 'PRICE'], foot: 'ACCEPTED BY · ____', badge: 'Add options and pricing', desc: 'Present your work and pricing with a ready-made proposal.' },
  invoice: { name: 'Invoice', phrase: 'invoice template', sub: 'INVOICE NO. ____ · DUE ____', cols: ['ITEM', 'AMOUNT'], foot: 'BALANCE DUE · $ ____', badge: 'Add line items and payment terms', desc: 'Bill faster and get paid sooner with a ready-made invoice.' },
  agreement: { name: 'Service agreement', phrase: 'service agreement template', sub: 'AGREEMENT TERM · ____', cols: ['COVERAGE', 'VISITS'], foot: 'SIGNED BY · ____', badge: 'Add coverage and terms', desc: 'Lock in recurring work with a ready-made service agreement.' },
  work: { name: 'Work order', phrase: 'work order template', sub: 'WORK ORDER NO. ____ · DATE ____', cols: ['TASK', 'STATUS'], foot: 'TECHNICIAN SIGN-OFF · ____', badge: 'Add tasks and sign-off', desc: 'Keep every job on track with a ready-made work order.' },
  inspection: { name: 'Inspection', phrase: 'inspection template', sub: 'INSPECTION DATE · ____', cols: ['EQUIPMENT', 'RESULT'], foot: 'INSPECTED BY · ____', badge: 'Add your findings', desc: 'Document every inspection with a ready-made template.' },
};

const TRADE: Record<Trade, { label: string; logo: string; tag: [string, string]; rows: string[] }> = {
  Fire: { label: 'Fire systems', logo: '/redesign/logo-zf.webp', tag: ['#FDE2E6', '#B0263A'], rows: ['Fire alarm inspection', 'Sprinkler system inspection', 'Fire extinguisher service', 'Emergency lighting test', 'Fire pump test', 'Kitchen hood suppression'] },
  HVAC: { label: 'HVAC', logo: '/redesign/logo-zh.webp', tag: ['#FDF1F2', '#C93347'], rows: ['AC tune-up', 'Furnace inspection', 'Refrigerant recharge', 'Duct cleaning', 'Thermostat install', 'Heat pump service'] },
  Plumbing: { label: 'Plumbing', logo: '/redesign/logo-zp.webp', tag: ['#EEF3FB', '#2F5DA8'], rows: ['Drain cleaning', 'Water heater flush', 'Leak repair', 'Faucet install', 'Sewer camera inspection', 'Backflow test'] },
  Electrical: { label: 'Electrical', logo: '/redesign/logo-zel.webp', tag: ['#FFF6E5', '#A86A00'], rows: ['Panel upgrade', 'Outlet install', 'Lighting retrofit', 'EV charger install', 'Circuit troubleshooting', 'Generator hookup'] },
  'Water damage': { label: 'Water damage', logo: '/redesign/logo-zt.webp', tag: ['#E9F6F6', '#1E7676'], rows: ['Water extraction', 'Dehumidifier setup', 'Moisture mapping', 'Drywall removal', 'Antimicrobial treatment', 'Structural drying'] },
};

export const TEMPLATE_PATHS = TEMPLATES.map((t) => t[0]);

// Title Case -> sentence case, keeping acronyms and brand names.
const KEEP = /^(I|ZenTrades|ZenFire|ZenHVAC|ZenPlumbing|ZenElectrical|QuickBooks|Adobe|Acrobat|Reader|PDF|NFPA)$/;
function sentence(s: string) {
  let first = true;
  return s.replace(/[A-Za-z][A-Za-z’']*/g, (w) => {
    const out = first || KEEP.test(w) || !/^[A-Z][a-z’']*$/.test(w) ? w : w.toLowerCase();
    first = false;
    return out;
  }).replace(/^./, (c) => c.toUpperCase());
}

function eyebrow(h: string) {
  const R: [RegExp, string][] = [
    [/pros and cons/i, 'Pros and cons'], [/access/i, 'How to access'], [/include|look like|contain/i, 'What’s inside'],
    [/material/i, 'Materials pricing'], [/strateg/i, 'Pricing strategies'], [/cost factor/i, 'Cost factors'],
    [/benefit|useful|assist|help/i, 'Benefits'], [/upgrade|pen ?& ?paper|anywhere|streamline|software/i, 'Go digital'],
    [/standard|maintenance/i, 'Standards'], [/inspecting/i, 'Inspections'], [/barrier|protection/i, 'Why it matters'],
  ];
  for (const [re, t] of R) if (re.test(h)) return t;
  return sentence(h.split(/\s+/).slice(0, 3).join(' '));
}

// Split a heading so its last words get the accent colour.
function accent(h: string): [string, string] {
  const w = h.replace(/[?:]\s*$/, '').split(' ');
  const n = w.length >= 6 ? 3 : w.length >= 3 ? 2 : 1;
  return [w.slice(0, -n).join(' ') + (w.length > n ? ' ' : ''), w.slice(-n).join(' ') + (/[?]\s*$/.test(h) ? '?' : '')];
}

type Item = { t: 'p' | 'h3' | 'li'; text: string; list?: number; single?: boolean };
export type Block =
  | { k: 'p'; t: string }
  | { k: 'h3'; t: string }
  | { k: 'proscons'; pros: string[]; cons: string[] }
  | { k: 'chips'; items: string[] }
  | { k: 'numbered'; items: string[] }
  | { k: 'steps'; items: { h: string; t: string }[] };
export type Section = { id: string; label: string; h: [string, string]; blocks: Block[] };

function toBlocks(items: Item[]): Block[] {
  const out: Block[] = [];
  let i = 0;
  while (i < items.length) {
    const it = items[i];
    if (it.t === 'p' && /^[–-]?\s*pros$/i.test(it.text)) {
      const pros: string[] = [], cons: string[] = [];
      let side = pros;
      i++;
      while (i < items.length && (items[i].t === 'li' || /^[–-]?\s*cons$/i.test(items[i].text))) {
        if (items[i].t === 'li') side.push(items[i].text); else side = cons;
        i++;
      }
      out.push({ k: 'proscons', pros, cons });
      continue;
    }
    if (it.t === 'li' && it.single && items[i + 1]?.t === 'p') {
      const steps: { h: string; t: string }[] = [];
      while (i < items.length && items[i].t === 'li' && items[i].single && items[i + 1]?.t === 'p') {
        const h = items[i].text.replace(/\.$/, '');
        const ps: string[] = [];
        i++;
        // Only the first paragraphs after the last step stay with it; a
        // longer run of text after the final step is the section's outro.
        while (i < items.length && items[i].t === 'p') {
          const nextIsStep = items.slice(i).find((x) => x.t !== 'p');
          if (!nextIsStep && ps.length) break;
          ps.push(items[i].text);
          i++;
        }
        steps.push({ h: sentence(h), t: ps.join(' ') });
      }
      out.push({ k: 'steps', items: steps });
      continue;
    }
    if (it.t === 'li') {
      const group: string[] = [];
      while (i < items.length && items[i].t === 'li' && !(items[i].single && items[i + 1]?.t === 'p')) group.push(items[i++].text);
      const avg = group.reduce((a, s) => a + s.length, 0) / group.length;
      out.push({ k: avg < 70 ? 'chips' : 'numbered', items: group });
      continue;
    }
    out.push({ k: it.t === 'h3' ? 'h3' : 'p', t: it.t === 'h3' ? sentence(it.text) : it.text });
    i++;
  }
  return out;
}

export function templatePageData(path: string) {
  const row = TEMPLATES.find((t) => t[0] === path);
  const wp = loadPage(path);
  if (!row || !wp) return null;
  const [, title, trade, kind, formId] = row;
  const K = KIND[kind], T = TRADE[trade];
  const $ = cheerio.load(wp.body);
  $('header, footer, script, style, nav, .zt-nav, .zt-ft').remove();

  // Document-order items, split at headings.
  const heads: { h: string; items: Item[] }[] = [];
  const lists = new Map<unknown, number>();
  const seen = new Set<string>();
  let stop = false;
  $('h1, h2, h3, p, li').each((_, el) => {
    if (stop) return;
    const $el = $(el);
    if (el.tagName === 'p' && $el.closest('li').length) return;
    const li = el.tagName === 'li' ? $el.clone() : null;
    // "<strong>Blackwater</strong>Because…" -> "Blackwater: Because…"
    if (li) li.children('ul, ol').remove();
    if (li) li.find('strong, b').first().each((_, b) => { const t = $(b).text().trim(); if (t && !/[.:!?]$/.test(t) && li.text().trim().length > t.length + 2) $(b).text(t + ': '); });
    const text = (li ? li.text() : $el.text()).replace(/\s+/g, ' ').trim();
    if (!text) return;
    // A few pages mark a section title as h3 (e.g. "Pros and cons of flat-rate").
    if (/^h[12]$/.test(el.tagName) || (el.tagName === 'h3' && /^pros and cons/i.test(text))) {
      if (/^explore more templates/i.test(text)) { stop = true; return; }
      if (heads.length && heads[heads.length - 1].h.toLowerCase().replace(/[’']/g, '') === text.toLowerCase().replace(/[’']/g, '')) return;
      heads.push({ h: text, items: [] });
      return;
    }
    if (!heads.length) return;
    if (el.tagName === 'li') {
      if (seen.has(text)) return;
      seen.add(text);
      const L = $el.closest('ul, ol')[0];
      if (!lists.has(L)) lists.set(L, lists.size);
      heads[heads.length - 1].items.push({ t: 'li', text, list: lists.get(L), single: $(L).children('li').length === 1 });
    } else heads[heads.length - 1].items.push({ t: el.tagName === 'h3' ? 'h3' : 'p', text });
  });

  // First heading: the template name and its one-line lead. "Download our
  // template" holds the introduction; everything after it is the guide.
  const lead = heads[0]?.items.find((x) => x.t === 'p')?.text || K.desc;
  let rest = heads.slice(1);
  let intro: string[] = heads[0]?.items.filter((x) => x.t === 'p').slice(1).map((x) => x.text) || [];
  const dl = rest.findIndex((x) => /download our template/i.test(x.h));
  if (dl >= 0) {
    intro = intro.concat(rest[dl].items.filter((x) => x.t === 'p').map((x) => x.text));
    rest = rest.slice(dl + 1);
  }
  const sections: Section[] = rest
    .filter((s) => s.items.length)
    .map((s, i) => ({ id: 's' + (i + 1), label: eyebrow(s.h), h: accent(sentence(s.h)), blocks: toBlocks(s.items) }));

  // Closing paragraphs of the last section go in the dark call-to-action card.
  let cta: string[] = [];
  const last = sections[sections.length - 1];
  if (last) {
    let j = last.blocks.length;
    while (j > 0 && last.blocks[j - 1].k === 'p') j--;
    if (j > 0 && j < last.blocks.length) {
      cta = last.blocks.slice(j).map((b) => (b as { t: string }).t);
      last.blocks = last.blocks.slice(0, j);
    }
  }

  const words = title.split(' ');
  const pi = title.toLowerCase().indexOf(K.phrase.split(' ')[0] === 'service' ? 'service agreement' : K.phrase.split(' ')[0]);
  const h1: [string, string] = pi > 0 ? [title.slice(0, pi), title.slice(pi)] : [words.slice(0, -2).join(' ') + ' ', words.slice(-2).join(' ')];

  const same = TEMPLATES.filter((t) => t[0] !== path && t[2] === trade);
  const others = TEMPLATES.filter((t) => t[0] !== path && t[2] !== trade);
  const more = same.concat(others).slice(0, 3).map((t) => ({ t: t[1].charAt(0).toUpperCase() + t[1].slice(1), href: t[0], type: KIND[t[3]].name, tag: t[2], tagC: TRADE[t[2]].tag, d: KIND[t[3]].desc.replace('ready-made', 'ready-made ' + (t[2] === 'Water damage' ? 'water damage' : t[2] === 'Fire' ? 'fire' : t[2] === 'HVAC' ? 'HVAC' : t[2].toLowerCase())) }));

  return {
    path, formId, title, h1, lead, intro, sections, cta,
    crumb: sentence(`${T.label} ${K.name.toLowerCase()}`),
    pill: `${trade} · ${K.name}`,
    facts: ['Free download', T.label, 'Ready to edit'],
    doc: { title: sentence(`${T.label} ${K.name.toLowerCase()}`), sub: K.sub, cols: K.cols, foot: K.foot, badge: K.badge, rows: T.rows, logo: T.logo },
    vertical: '/' + path.split('/')[1],
    demo: '/' + path.split('/')[1] + '/book-demo',
    more,
  };
}
export type TemplateData = NonNullable<ReturnType<typeof templatePageData>>;
