// Server-side link previews for tour and destination pages
// (/tours/:slug, /destinations/:slug).
//
// Why: the site is a client-side React app, so index.html always carries
// the generic homepage og:/twitter: tags. Facebook, WhatsApp, LinkedIn, X
// and Google Business Profile read the raw HTML without running
// JavaScript, so without this every shared link previewed as the homepage.
// This edge function fetches the tour/destination from Supabase and swaps
// in its title, description, photo (and tour price) before the HTML is sent.
//
// Fail-open: any error, timeout, unknown slug or missing env var simply
// serves the normal page unchanged.
//
// Needs the Netlify environment variable VITE_SUPABASE_ANON_KEY (or
// SUPABASE_ANON_KEY) set in Netlify → Site configuration → Environment
// variables, with "Functions" scope. VITE_SUPABASE_URL is optional.

// Minimal local types so this file has no package dependency.
type Context = { next(): Promise<Response> };
type Config = { path: string | string[] };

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

type DestinationOgRow = {
  slug: string;
  name: string;
  region: string | null;
  short: string | null;
  seo_title: string | null;
  seo_description: string | null;
  destination_images: { image_url: string; sort_order: number }[] | null;
};

type Preview = {
  title: string;
  description: string;
  image: string | null;
  imageAlt: string;
  path: string;
  ogType: 'website' | 'product';
  priceAmount: number | null;
};

async function queryOne<T>(table: string, params: Record<string, string>): Promise<T | null> {
  const key = envGet('VITE_SUPABASE_ANON_KEY') ?? envGet('SUPABASE_ANON_KEY');
  if (!key) return null;
  const base = envGet('VITE_SUPABASE_URL') ?? envGet('SUPABASE_URL') ?? DEFAULT_SUPABASE_URL;
  const res = await fetch(`${base}/rest/v1/${table}?${new URLSearchParams({ ...params, limit: '1' })}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as T[];
  return rows[0] ?? null;
}

async function tourPreview(slug: string): Promise<Preview | null> {
  const tour = await queryOne<TourOgRow>('tours', {
    select:
      'slug,title,tagline,seo_title,seo_description,duration_label,price_from,sale_price,show_price,tour_images(image_url,sort_order)',
    slug: `eq.${slug}`,
    is_active: 'eq.true',
    'tour_images.order': 'sort_order.asc',
    'tour_images.limit': '1',
  });
  if (!tour) return null;

  const base = Number(tour.price_from ?? 0);
  const sale = tour.sale_price == null ? null : Number(tour.sale_price);
  const showPrice = !!tour.show_price && base > 0;
  const current = showPrice ? (sale != null && sale > 0 && sale < base ? sale : base) : null;
  const pricePart = current != null
    ? (sale != null && current === sale ? `SALE ${usd(current)} (was ${usd(base)})` : usd(current))
    : null;
  const lead = [tour.duration_label, pricePart ? `${pricePart} per person` : null].filter(Boolean).join(' · ');
  const body = tour.seo_description || tour.tagline || `Rwanda tour with ${SITE_NAME}.`;

  return {
    title: `${tour.seo_title || tour.title}${pricePart ? ` — ${pricePart}` : ''} | ${SITE_NAME}`,
    description: lead ? `${lead}. ${body}` : body,
    image: tour.tour_images?.[0]?.image_url ?? null,
    imageAlt: tour.title,
    path: `/tours/${tour.slug}`,
    ogType: current != null ? 'product' : 'website',
    priceAmount: current,
  };
}

async function destinationPreview(slug: string): Promise<Preview | null> {
  const dest = await queryOne<DestinationOgRow>('destinations', {
    select: 'slug,name,region,short,seo_title,seo_description,destination_images(image_url,sort_order)',
    slug: `eq.${slug}`,
    is_active: 'eq.true',
    'destination_images.order': 'sort_order.asc',
    'destination_images.limit': '1',
  });
  if (!dest) return null;
  const body = dest.seo_description || dest.short || `Explore ${dest.name}, Rwanda, with ${SITE_NAME}.`;
  return {
    title: `${dest.seo_title || dest.name}${dest.region ? `, ${dest.region}` : ''} | ${SITE_NAME}`,
    description: body,
    image: dest.destination_images?.[0]?.image_url ?? null,
    imageAlt: dest.name,
    path: `/destinations/${dest.slug}`,
    ogType: 'website',
    priceAmount: null,
  };
}

export default async function handler(request: Request, context: Context) {
  const url = new URL(request.url);
  const match = url.pathname.match(/^\/(tours|destinations)\/([a-z0-9-]+)\/?$/i);
  if (!match || request.method !== 'GET') return context.next();

  const response = await context.next();
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('text/html')) return response;

  try {
    const slug = match[2].toLowerCase();
    const p = match[1].toLowerCase() === 'tours' ? await tourPreview(slug) : await destinationPreview(slug);
    if (!p) return response;

    const pageUrl = `${url.origin}${p.path}`;
    const tags = [
      `<title>${esc(p.title)}</title>`,
      `<meta name="description" content="${esc(p.description)}" />`,
      `<link rel="canonical" href="${esc(pageUrl)}" />`,
      `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
      `<meta property="og:type" content="${p.ogType}" />`,
      `<meta property="og:title" content="${esc(p.title)}" />`,
      `<meta property="og:description" content="${esc(p.description)}" />`,
      `<meta property="og:url" content="${esc(pageUrl)}" />`,
      p.image ? `<meta property="og:image" content="${esc(p.image)}" />` : '',
      p.image ? `<meta property="og:image:alt" content="${esc(p.imageAlt)}" />` : '',
      p.priceAmount != null ? `<meta property="product:price:amount" content="${p.priceAmount}" />` : '',
      p.priceAmount != null ? `<meta property="product:price:currency" content="USD" />` : '',
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${esc(p.title)}" />`,
      `<meta name="twitter:description" content="${esc(p.description)}" />`,
      p.image ? `<meta name="twitter:image" content="${esc(p.image)}" />` : '',
    ].filter(Boolean).join('\n    ');

    // Without a page photo, keep the site's default share image rather than
    // sending a preview with no picture at all.
    const strip = p.image
      ? /<meta\s[^>]*(?:property="og:[^"]*"|name="twitter:[^"]*"|name="description")[^>]*>\s*/gi
      : /<meta\s[^>]*(?:property="og:(?!image)[^"]*"|name="twitter:(?!image)[^"]*"|name="description")[^>]*>\s*/gi;

    let html = await response.text();
    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, '')
      .replace(strip, '')
      .replace(/<link\s[^>]*rel="canonical"[^>]*>\s*/gi, '')
      .replace(/<\/head>/i, `    ${tags}\n  </head>`);

    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('etag');
    return new Response(html, { status: response.status, headers });
  } catch (err) {
    console.error('page-og: falling back to default tags', err);
    return response;
  }
}

export const config: Config = {
  path: ['/tours/*', '/destinations/*'],
};
