// Server-side link previews for tour pages (/tours/:slug).
//
// Why: the site is a client-side React app, so index.html always carries
// the generic homepage og:/twitter: tags. Facebook, WhatsApp, LinkedIn, X
// and Google Business Profile read the raw HTML without running
// JavaScript, so without this every shared tour link previewed as the
// homepage. This edge function fetches the tour from Supabase and swaps in
// that tour's title, description, photo and price before the HTML is sent.
//
// Fail-open: any error, timeout, unknown slug or missing env var simply
// serves the normal page unchanged.
//
// Needs the Netlify environment variable VITE_SUPABASE_ANON_KEY (or
// SUPABASE_ANON_KEY) set in Netlify → Site configuration → Environment
// variables, with "Functions" scope. VITE_SUPABASE_URL is optional.

// Minimal local types so this file has no package dependency.
type Context = { next(): Promise<Response> };
type Config = { path: string };

const DEFAULT_SUPABASE_URL = 'https://fuddsuopzrsbmywniffl.supabase.co';
const SITE_NAME = 'Alcka Safaris & Tours';

type TourOgRow = {
  slug: string;
  title: string;
  tagline: string | null;
  seo_title: string | null;
  seo_description: string | null;
  duration_label: string | null;
  price_from: number | null;
  sale_price: number | null;
  show_price: boolean | null;
  tour_images: { image_url: string; sort_order: number }[] | null;
};

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function usd(n: number): string {
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

function envGet(name: string): string | undefined {
  try {
    const g = globalThis as { Netlify?: { env?: { get(key: string): string | undefined } } };
    return g.Netlify?.env?.get(name) ?? undefined;
  } catch {
    return undefined;
  }
}

async function fetchTour(slug: string): Promise<TourOgRow | null> {
  const key = envGet('VITE_SUPABASE_ANON_KEY') ?? envGet('SUPABASE_ANON_KEY');
  if (!key) return null;
  const base = envGet('VITE_SUPABASE_URL') ?? envGet('SUPABASE_URL') ?? DEFAULT_SUPABASE_URL;
  const params = new URLSearchParams({
    select:
      'slug,title,tagline,seo_title,seo_description,duration_label,price_from,sale_price,show_price,tour_images(image_url,sort_order)',
    slug: `eq.${slug}`,
    is_active: 'eq.true',
    'tour_images.order': 'sort_order.asc',
    'tour_images.limit': '1',
    limit: '1',
  });
  const res = await fetch(`${base}/rest/v1/tours?${params}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as TourOgRow[];
  return rows[0] ?? null;
}

export default async function handler(request: Request, context: Context) {
  const url = new URL(request.url);
  const match = url.pathname.match(/^\/tours\/([a-z0-9-]+)\/?$/i);
  if (!match || request.method !== 'GET') return context.next();

  const response = await context.next();
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('text/html')) return response;

  try {
    const tour = await fetchTour(match[1].toLowerCase());
    if (!tour) return response;

    const base = Number(tour.price_from ?? 0);
    const sale = tour.sale_price == null ? null : Number(tour.sale_price);
    const showPrice = !!tour.show_price && base > 0;
    const current = showPrice ? (sale != null && sale > 0 && sale < base ? sale : base) : null;

    const pricePart = current != null
      ? (sale != null && current === sale ? `SALE ${usd(current)} (was ${usd(base)})` : usd(current))
      : null;
    const title = `${tour.seo_title || tour.title}${pricePart ? ` — ${pricePart}` : ''} | ${SITE_NAME}`;
    const lead = [tour.duration_label, pricePart ? `${pricePart} per person` : null].filter(Boolean).join(' · ');
    const body = tour.seo_description || tour.tagline || `Rwanda tour with ${SITE_NAME}.`;
    const description = lead ? `${lead}. ${body}` : body;
    const image = tour.tour_images?.[0]?.image_url;
    const pageUrl = `${url.origin}/tours/${tour.slug}`;

    const tags = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(description)}" />`,
      `<link rel="canonical" href="${esc(pageUrl)}" />`,
      `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
      `<meta property="og:type" content="${current != null ? 'product' : 'website'}" />`,
      `<meta property="og:title" content="${esc(title)}" />`,
      `<meta property="og:description" content="${esc(description)}" />`,
      `<meta property="og:url" content="${esc(pageUrl)}" />`,
      image ? `<meta property="og:image" content="${esc(image)}" />` : '',
      image ? `<meta property="og:image:alt" content="${esc(tour.title)}" />` : '',
      current != null ? `<meta property="product:price:amount" content="${current}" />` : '',
      current != null ? `<meta property="product:price:currency" content="USD" />` : '',
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${esc(title)}" />`,
      `<meta name="twitter:description" content="${esc(description)}" />`,
      image ? `<meta name="twitter:image" content="${esc(image)}" />` : '',
    ].filter(Boolean).join('\n    ');

    let html = await response.text();
    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, '')
      .replace(/<meta\s[^>]*(?:property="og:[^"]*"|name="twitter:[^"]*"|name="description")[^>]*>\s*/gi, '')
      .replace(/<link\s[^>]*rel="canonical"[^>]*>\s*/gi, '')
      .replace(/<\/head>/i, `    ${tags}\n  </head>`);

    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('etag');
    return new Response(html, { status: response.status, headers });
  } catch (err) {
    console.error('tour-og: falling back to default tags', err);
    return response;
  }
}

export const config: Config = {
  path: '/tours/*',
};
