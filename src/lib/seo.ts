import { useEffect } from 'react';

// This is a client-side-only SPA (Vite, no SSR/prerendering). Modern
// crawlers execute JavaScript and do pick up tags set this way, but a
// crawler that doesn't run JS would only ever see index.html's static
// defaults. If perfect first-paint SEO becomes a priority later, the real
// fix is prerendering/SSR (e.g. vite-plugin-ssr, Astro islands, or moving to
// Next.js) — not something to bolt onto this architecture blindly.

export const SITE_NAME = 'Alcka Safaris & Tours';

// No fixed production domain is known from the codebase (only the Supabase
// project URL is configured) — using the page's actual runtime origin keeps
// canonical/OG URLs correct wherever this is deployed (Netlify preview,
// staging, or the eventual custom domain). Once a permanent domain is live,
// consider hardcoding it here so canonical URLs stay stable even if the site
// is ever reachable from more than one host.
function siteUrl(path: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${path}`;
}

type MetaConfig = {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useMeta({ title, description, path, image, type = 'website', noindex = false }: MetaConfig) {
  useEffect(() => {
    const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
    const url = siteUrl(path);

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', url);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    if (image) {
      upsertMeta('property', 'og:image', image);
      upsertMeta('name', 'twitter:image', image);
    }
    upsertLink('canonical', url);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
  }, [title, description, path, image, type, noindex]);
}

// Injects/updates a single JSON-LD <script> block, keyed by id so repeated
// calls (or a route change) replace rather than duplicate it.
export function useJsonLd(id: string, data: object | null) {
  useEffect(() => {
    if (!data) return;
    let el = document.head.querySelector<HTMLScriptElement>(`script[data-jsonld="${id}"]`);
    if (!el) {
      el = document.createElement('script');
      el.type = 'application/ld+json';
      el.dataset.jsonld = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
    return () => {
      el?.remove();
    };
  }, [id, data]);
}
