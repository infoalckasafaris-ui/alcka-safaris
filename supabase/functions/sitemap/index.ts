// Dynamically generated sitemap.xml.
//
// Why an edge function instead of a static file: tours, destinations, and
// blog posts are all database-backed and editable by the admin at any
// time. A sitemap.xml checked into the repo would silently go stale the
// moment someone adds a tour, adds a destination, or publishes a post —
// this queries the live tables on every request instead, so it's always
// accurate. Only publicly visible rows are included (is_active tours,
// is_active destinations, is_published posts), matching the public RLS
// policies.
//
// Destinations are database-backed (see supabase/migrations/
// 20260901010000_create_destinations.sql onward) and queried the same way
// as tours/blog_posts below — there is no hardcoded destination list here
// to go stale.
//
// Deploy: supabase functions deploy sitemap
// Required secret: supabase secrets set SITE_URL=https://your-production-domain
// (falls back to an empty origin — i.e. relative URLs — if unset, which is
// invalid per the sitemap spec, so this MUST be set before relying on it).
//
// Netlify (or equivalent host) needs to proxy /sitemap.xml to this function's
// URL — see the rule added in public/_redirects.

import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SITE_URL = Deno.env.get('SITE_URL') ?? '';

type UrlEntry = { loc: string; lastmod?: string; changefreq: string; priority: string };

// Mirrors the public routes actually registered in src/App.tsx. Admin
// routes (/admin/*) are intentionally never included here.
const staticPaths: { path: string; changefreq: string; priority: string }[] = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/why-choose-us', changefreq: 'monthly', priority: '0.5' },
  { path: '/services', changefreq: 'monthly', priority: '0.6' },
  { path: '/tours', changefreq: 'weekly', priority: '0.9' },
  { path: '/destinations', changefreq: 'weekly', priority: '0.8' },
  { path: '/gallery', changefreq: 'monthly', priority: '0.5' },
  { path: '/faq', changefreq: 'monthly', priority: '0.5' },
  { path: '/booking', changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/connect', changefreq: 'yearly', priority: '0.3' },
  { path: '/blog', changefreq: 'weekly', priority: '0.6' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms-conditions', changefreq: 'yearly', priority: '0.3' },
  { path: '/cookie-policy', changefreq: 'yearly', priority: '0.3' },
];

function xmlEscape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function toUrlXml(u: UrlEntry): string {
  const lastmod = u.lastmod ? `\n    <lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : '';
  return `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>${lastmod}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`;
}

Deno.serve(async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const urls: UrlEntry[] = staticPaths.map((p) => ({ loc: `${SITE_URL}${p.path}`, changefreq: p.changefreq, priority: p.priority }));

  const { data: destinations } = await supabase.from('destinations').select('slug, updated_at').eq('is_active', true);
  for (const d of destinations ?? []) {
    urls.push({ loc: `${SITE_URL}/destinations/${d.slug}`, lastmod: d.updated_at, changefreq: 'monthly', priority: '0.7' });
  }

  const { data: tours } = await supabase.from('tours').select('slug, updated_at').eq('is_active', true);
  for (const t of tours ?? []) {
    urls.push({ loc: `${SITE_URL}/tours/${t.slug}`, lastmod: t.updated_at, changefreq: 'weekly', priority: '0.8' });
  }

  const { data: posts } = await supabase.from('blog_posts').select('slug, updated_at').eq('is_published', true);
  for (const p of posts ?? []) {
    urls.push({ loc: `${SITE_URL}/blog/${p.slug}`, lastmod: p.updated_at, changefreq: 'monthly', priority: '0.5' });
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(toUrlXml)
    .join('\n')}\n</urlset>\n`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
});
