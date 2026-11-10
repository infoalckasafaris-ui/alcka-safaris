import { useSettings } from '@/lib/hooks';
import { useJsonLd, SITE_NAME } from '@/lib/seo';
import { BRAND_LOGO } from '@/lib/brand';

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
    logo: `${origin}${BRAND_LOGO.black}`,
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
  });

  return null;
}
