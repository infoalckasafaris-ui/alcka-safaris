import type { TourWithImages, DestinationWithImages } from '@/lib/types';
import { formatUsd, resolveTourPrice } from '@/lib/price';
import { SITE_NAME } from '@/lib/seo';

// Post text for the admin "Share / Post" window (SharePostModal), per
// platform, for tours and destinations.

export type Platform = 'facebook' | 'instagram' | 'whatsapp' | 'google' | 'x' | 'linkedin';

function buildTourText(tour: TourWithImages, platform: Platform, url: string): string {
  const price = resolveTourPrice(tour.price_from, tour.sale_price, tour.show_price);
  const priceLine = price
    ? price.onSale
      ? `🔥 SALE: ${formatUsd(price.current)} per person (was ${formatUsd(price.original!)})`
      : `💵 ${formatUsd(price.current)} per person`
    : '💬 Price on request — message us for a quote';
  const highlights = (tour.highlights ?? []).slice(0, 4);
  const days = tour.itinerary.slice(0, 6).map((d) => `Day ${d.day_number}: ${d.title}`);
  const tags = '#Rwanda #VisitRwanda #RwandaSafari #GorillaTrekking #Africa #Safari #TravelRwanda';
  const durationLine = tour.duration_label ? `🗓️ ${tour.duration_label}` : '';

  switch (platform) {
    case 'google': {
      // GBP update: max 1500 chars. The link goes on the post's "Book"
      // button, not in the text.
      const parts = [
        tour.title,
        [durationLine, priceLine].filter(Boolean).join(' · '),
        tour.tagline ?? '',
        highlights.length ? `Highlights:\n${highlights.map((h) => `• ${h}`).join('\n')}` : '',
        `Book with ${SITE_NAME} — tap "Book" below.`,
      ];
      return parts.filter(Boolean).join('\n\n').slice(0, 1500);
    }
    case 'x': {
      const base = `${tour.title}${tour.duration_label ? ` (${tour.duration_label})` : ''}${price ? ` — ${formatUsd(price.current)}` : ''}\n\nBook now 👇`;
      return `${base}\n${url}\n\n#Rwanda #Safari #VisitRwanda`;
    }
    case 'whatsapp':
      return [
        `*${tour.title}*`,
        [durationLine, priceLine].filter(Boolean).join('\n'),
        tour.tagline ?? '',
        highlights.length ? highlights.map((h) => `✅ ${h}`).join('\n') : '',
        `See the full itinerary & book:\n${url}`,
      ]
        .filter(Boolean)
        .join('\n\n');
    case 'instagram':
      // Instagram/TikTok captions do not make links clickable.
      return [
        `${tour.title} 🌍`,
        [durationLine, priceLine].filter(Boolean).join('\n'),
        tour.tagline ?? '',
        highlights.length ? highlights.map((h) => `✨ ${h}`).join('\n') : '',
        `📩 Book via the link in our bio or DM us on WhatsApp.`,
        tags,
      ]
        .filter(Boolean)
        .join('\n\n');
    case 'linkedin':
    case 'facebook':
    default:
      return [
        `${tour.title} 🌍`,
        [durationLine, priceLine].filter(Boolean).join('\n'),
        tour.tagline ?? '',
        highlights.length ? `Highlights:\n${highlights.map((h) => `✅ ${h}`).join('\n')}` : '',
        days.length ? `Itinerary:\n${days.join('\n')}` : '',
        `👉 Full itinerary & booking: ${url}`,
        platform === 'facebook' ? tags : '#Rwanda #Travel #Tourism',
      ]
        .filter(Boolean)
        .join('\n\n');
  }
}

function buildDestinationText(dest: DestinationWithImages, platform: Platform, url: string): string {
  const where = dest.region ? `📍 ${dest.region}, Rwanda` : '📍 Rwanda';
  const attractions = (dest.attractions ?? []).slice(0, 4).map((a) => a.title).filter(Boolean);
  const bestTime = dest.best_time ? `🗓️ Best time to visit: ${dest.best_time}` : '';
  const tags = '#Rwanda #VisitRwanda #RwandaSafari #Africa #Travel #ExploreRwanda';

  switch (platform) {
    case 'google':
      return [
        `Discover ${dest.name}`,
        where,
        dest.short,
        attractions.length ? `Top experiences:\n${attractions.map((a) => `• ${a}`).join('\n')}` : '',
        `Plan your visit with ${SITE_NAME} — tap "Learn more" below.`,
      ].filter(Boolean).join('\n\n').slice(0, 1500);
    case 'x':
      return `Discover ${dest.name} 🌍 ${dest.short ? `— ${dest.short}` : ''}`.slice(0, 200) + `\n${url}\n\n#Rwanda #VisitRwanda`;
    case 'whatsapp':
      return [
        `*Discover ${dest.name}*`,
        where,
        dest.short,
        attractions.length ? attractions.map((a) => `✅ ${a}`).join('\n') : '',
        `Read more & plan your trip:\n${url}`,
      ].filter(Boolean).join('\n\n');
    case 'instagram':
      return [
        `Discover ${dest.name} 🌍`,
        where,
        dest.short,
        attractions.length ? attractions.map((a) => `✨ ${a}`).join('\n') : '',
        bestTime,
        `📩 Plan your trip via the link in our bio or DM us on WhatsApp.`,
        tags,
      ].filter(Boolean).join('\n\n');
    case 'linkedin':
    case 'facebook':
    default:
      return [
        `Discover ${dest.name} 🌍`,
        where,
        dest.short,
        attractions.length ? `Top experiences:\n${attractions.map((a) => `✅ ${a}`).join('\n')}` : '',
        bestTime,
        `👉 Read more & plan your trip: ${url}`,
        platform === 'facebook' ? tags : '#Rwanda #Travel #Tourism',
      ].filter(Boolean).join('\n\n');
  }
}

export type ShareSubject = {
  kind: 'tour' | 'destination';
  slug: string;
  title: string;
  isActive: boolean;
  image: string | null;
  buildText: (platform: Platform, url: string) => string;
};

export function tourShareSubject(tour: TourWithImages): ShareSubject {
  return {
    kind: 'tour',
    slug: tour.slug,
    title: tour.title,
    isActive: tour.is_active,
    image: tour.images[0]?.image_url ?? null,
    buildText: (platform, url) => buildTourText(tour, platform, url),
  };
}

export function destinationShareSubject(dest: DestinationWithImages): ShareSubject {
  return {
    kind: 'destination',
    slug: dest.slug,
    title: dest.name,
    isActive: dest.is_active,
    image: dest.images[0]?.image_url ?? null,
    buildText: (platform, url) => buildDestinationText(dest, platform, url),
  };
}

