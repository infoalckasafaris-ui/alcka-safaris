import { useEffect } from 'react';
import { useSettings } from '@/lib/hooks';
import { useJsonLd, SITE_NAME } from '@/lib/seo';

// Fallback values match the seeded defaults in
// supabase/migrations/20260724214834_seed_database_content.sql and the
// hardcoded constants already used in Contact.tsx/Footer.tsx — not invented.
const FALLBACK = {
  phone: '+250 788 123 456',
  email: 'hello@alckasafaris.com',
  address: 'KG 7 Avenue, Kigali, Rwanda',
};

// Renders no visible UI — injects a TravelAgency JSON-LD block site-wide so
// search engines have a reliable, structured source for the business's
// name/contact/address instead of guessing from page text.
export default function OrganizationSchema() {
  const settings = useSettings();
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  // index.html ships static favicon files as the pre-JS default. Once
  // settings.logo_url loads, prefer it so the tab icon stays in sync with
  // whatever logo is currently set in the CMS, without a redeploy.
  useEffect(() => {
    if (!settings?.logo_url) return;
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = settings.logo_url;
  }, [settings?.logo_url]);

  const socialLinks = [settings?.facebook_url, settings?.instagram_url, settings?.twitter_url, settings?.youtube_url, settings?.linkedin_url].filter(
    (url): url is string => !!url?.trim() && url !== '#'
  );

  useJsonLd('organization', {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: settings?.company_name ?? SITE_NAME,
    url: origin,
    telephone: settings?.phone ?? FALLBACK.phone,
    email: settings?.email ?? FALLBACK.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.address ?? FALLBACK.address,
      addressCountry: 'RW',
    },
    ...(settings?.logo_url ? { logo: settings.logo_url } : {}),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  });

  return null;
}
