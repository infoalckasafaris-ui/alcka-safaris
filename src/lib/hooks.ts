import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type {
  TourWithImages,
  GalleryRow,
  TestimonialRow,
  FaqRow,
  SettingsRow,
  BlogPostRow,
  BlogPostWithImages,
  HomeContentRow,
  HomeStatRow,
  HomeFeatureRow,
  AboutContentRow,
  AboutValueRow,
  TeamMemberRow,
  WhyChooseUsContentRow,
  ToursContentRow,
  PageHeroRow,
  ServiceRow,
  LegalPageRow,
} from '@/lib/types';
import type { PageHeroSlug } from '@/lib/api/pageHeroes';
import { tours as staticTours } from '@/data/tours';
import { resolveTourPrice, type TourPrice } from '@/lib/price';
import { galleryItems, galleryCategories } from '@/data/gallery';
import { testimonials as staticTestimonials } from '@/data/site';
import { faqs as staticFaqs } from '@/data/faq';
import { images } from '@/data/images';
import { fetchActiveDestinations, fetchDestinationBySlug, type DestinationDetail } from '@/lib/api/destinations';
import type { DestinationWithImages } from '@/lib/types';

// Map a DB tour row to the shape the existing TourCard/detail components expect
type PublicItineraryDay = {
  id: string;
  day: string;
  title: string;
  detail: string;
  subtitle: string | null;
  highlights: string[];
  overnight: string | null;
};

type PublicTour = {
  id: string;
  slug: string;
  title: string;
  duration: string;
  durationDays: number;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  includes: string[];
  excludes: string[];
  notSuitableFor: string[];
  languages: string | null;
  pickupInfo: string | null;
  cancellationInfo: string | null;
  itinerary: PublicItineraryDay[];
  highlights: string[];
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  bestFor: string;
  price: TourPrice | null;
  whatToPack: string[];
  bestTime: string | null;
  maxTravelers: number | null;
  featured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
};

function mapTour(t: TourWithImages): PublicTour {
  const imgs = t.images ?? [];
  const days = [...(t.itinerary ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  return {
    id: t.id,
    slug: t.slug,
    title: t.title,
    duration: t.duration_label,
    durationDays: t.duration_days,
    tagline: t.tagline ?? '',
    description: t.description ?? '',
    image: imgs[0]?.image_url ?? images.heroLandscape,
    gallery: imgs.map((i) => i.image_url),
    includes: t.includes ?? [],
    excludes: t.excludes ?? [],
    notSuitableFor: t.not_suitable_for ?? [],
    languages: t.languages,
    pickupInfo: t.pickup_info,
    cancellationInfo: t.cancellation_info,
    itinerary: days.map((d) => ({
      id: d.id,
      day: `Day ${d.day_number}`,
      title: d.title,
      detail: d.description,
      subtitle: d.subtitle ?? null,
      highlights: d.highlights ?? [],
      overnight: d.overnight ?? null,
    })),
    highlights: t.highlights ?? [],
    difficulty: (t.difficulty as PublicTour['difficulty']) ?? 'Easy',
    bestFor: t.best_for ?? '',
    price: resolveTourPrice(t.price_from, t.sale_price, t.show_price ?? false),
    whatToPack: t.what_to_pack ?? [],
    bestTime: t.best_time ?? null,
    maxTravelers: t.max_travelers ?? null,
    featured: t.featured,
    seoTitle: t.seo_title,
    seoDescription: t.seo_description,
  };
}

function staticTourMap(): PublicTour[] {
  return staticTours.map((t) => ({
    id: t.slug,
    slug: t.slug,
    title: t.title,
    duration: t.duration,
    durationDays: t.durationDays,
    tagline: t.tagline,
    description: t.description,
    image: t.image,
    gallery: t.gallery,
    includes: t.includes,
    excludes: [],
    notSuitableFor: [],
    languages: null,
    pickupInfo: null,
    cancellationInfo: null,
    itinerary: t.itinerary.map((d, i) => ({
      id: `${t.slug}-${i}`,
      day: d.day,
      title: d.title,
      detail: d.detail,
      subtitle: null,
      highlights: [],
      overnight: null,
    })),
    highlights: t.highlights,
    difficulty: t.difficulty,
    bestFor: t.bestFor,
    price: null,
    whatToPack: [],
    bestTime: null,
    maxTravelers: null,
    featured: false,
    seoTitle: null,
    seoDescription: null,
  }));
}

// Gorilla trekking is the flagship experience: always listed first, in the
// same relative order otherwise (Array.prototype.sort is stable).
function isGorillaTour(t: PublicTour): boolean {
  return /gorilla/i.test(t.slug) || /gorilla/i.test(t.title);
}

export function pinGorillaFirst<T extends PublicTour>(list: T[]): T[] {
  return [...list].sort((a, b) => Number(isGorillaTour(b)) - Number(isGorillaTour(a)));
}

// ============ HOOKS ============

export function useTours() {
  const [tours, setTours] = useState<PublicTour[]>(pinGorillaFirst(staticTourMap()));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('tours')
          .select('*, images:tour_images(*), itinerary:tour_itinerary(*)')
          .eq('is_active', true)
          .order('created_at', { ascending: true });
        if (error) throw error;
        // A successful query result is authoritative — including a
        // genuinely empty one (e.g. every tour deactivated) — and should
        // replace the static fallback. The fallback is only for when the
        // query itself fails (network/RLS/config issue).
        if (active) setTours(pinGorillaFirst((data as TourWithImages[]).map(mapTour)));
      } catch (err) {
        console.error('Failed to load tours from Supabase, showing static fallback:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { tours, loading };
}

export function useTour(slug: string | undefined) {
  const [tour, setTour] = useState<PublicTour | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      return;
    }
    // Try static first for instant render
    const staticMatch = staticTourMap().find((t) => t.slug === slug);
    if (staticMatch) setTour(staticMatch);

    (async () => {
      try {
        const { data, error } = await supabase
          .from('tours')
          .select('*, images:tour_images(*), itinerary:tour_itinerary(*)')
          .eq('slug', slug)
          .maybeSingle();
        if (error) throw error;
        // A successful query is authoritative, including a definitive "no
        // such tour" (data null) — that should clear the optimistic static
        // match, not leave a deleted tour looking bookable forever. The
        // static match is only kept if the query itself failed.
        if (active) setTour(data ? mapTour(data as TourWithImages) : null);
      } catch (err) {
        console.error(`Failed to load tour "${slug}" from Supabase, showing static fallback if available:`, err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  return { tour, loading };
}

export function useGallery() {
  const [items, setItems] = useState<GalleryRow[]>(
    galleryItems.map((g) => ({
      id: g.src,
      image_url: g.src,
      alt_text: g.alt,
      category: g.category,
      is_featured: false,
      created_at: '',
    }))
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('gallery')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (active) setItems((data as GalleryRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load gallery from Supabase, showing static fallback:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  return { items, categories, loading };
}

export function useTestimonials() {
  const [items, setItems] = useState<TestimonialRow[]>(
    staticTestimonials.map((t) => ({
      id: t.name,
      name: t.name,
      country: t.country,
      rating: t.rating,
      quote: t.quote,
      avatar_url: t.avatar,
      status: 'approved' as const,
      created_at: '',
    }))
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('testimonials')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (active) setItems((data as TestimonialRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load testimonials from Supabase, showing static fallback:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return items;
}

export function useFaqs() {
  const [items, setItems] = useState<FaqRow[]>(
    staticFaqs.map((f, i) => ({
      id: String(i),
      question: f.question,
      answer: f.answer,
      sort_order: i,
      is_active: true,
      created_at: '',
      updated_at: '',
    }))
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('faqs')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (active) setItems((data as FaqRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load FAQs from Supabase, showing static fallback:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return items;
}

export function useServices() {
  const [items, setItems] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (active) setItems((data as ServiceRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load services from Supabase:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { services: items, loading };
}

export function useSettings() {
  const [settings, setSettings] = useState<SettingsRow | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('settings')
          .select('*')
          .maybeSingle();
        if (error) throw error;
        if (active && data) {
          setSettings(data as SettingsRow);
        }
      } catch (err) {
        console.error('Failed to load settings from Supabase, using defaults:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return settings;
}

export function useBlogPosts() {
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('is_published', true)
          .order('published_at', { ascending: false, nullsFirst: false });
        if (error) throw error;
        if (active) setPosts((data as BlogPostRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load blog posts from Supabase:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { posts, loading };
}

export function useBlogPost(slug: string | undefined) {
  const [post, setPost] = useState<BlogPostWithImages | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const { data, error } = await supabase
          .from('blog_posts')
          .select('*, images:blog_post_images(*)')
          .eq('slug', slug)
          .maybeSingle();
        if (error) throw error;
        const row = data as (BlogPostRow & { images: BlogPostWithImages['images'] }) | null;
        if (active) setPost(row ? { ...row, images: [...row.images].sort((a, b) => a.sort_order - b.sort_order) } : null);
      } catch (err) {
        console.error(`Failed to load blog post "${slug}" from Supabase:`, err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  return { post, loading };
}

// Maps a DB destination row to the shape the existing Destinations/
// DestinationDetail/Home components expect (mirrors the old static
// `Destination` type in src/data/destinations.ts field-for-field, so the
// consuming JSX didn't need to change).
type PublicDestination = {
  id: string;
  slug: string;
  name: string;
  region: string;
  hero: string;
  short: string;
  history: string;
  attractions: { title: string; detail: string }[];
  gallery: string[];
  bestTime: string;
  tips: string[];
  weather: { season: string; months: string; temp: string; detail: string }[];
  seoTitle: string | null;
  seoDescription: string | null;
};

function mapDestination(d: DestinationWithImages): PublicDestination {
  const imgs = d.images ?? [];
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    region: d.region,
    hero: imgs[0]?.image_url ?? images.heroLandscape,
    short: d.short,
    history: d.history,
    attractions: d.attractions ?? [],
    gallery: imgs.map((i) => i.image_url),
    bestTime: d.best_time,
    tips: d.tips ?? [],
    weather: d.weather ?? [],
    seoTitle: d.seo_title,
    seoDescription: d.seo_description,
  };
}

// Destinations are fully database-backed as of this migration — unlike
// tours/gallery/testimonials/faqs (which pre-date DB backing and keep a
// static fallback for resilience), there is no static seed left to fall
// back to here. A query failure surfaces as a real error state rather than
// silently showing stale or fake content.
export function useDestinations() {
  const [destinations, setDestinations] = useState<PublicDestination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetchActiveDestinations();
        if (active) setDestinations(data.map(mapDestination));
      } catch (err) {
        console.error('Failed to load destinations from Supabase:', err);
        if (active) setError(err instanceof Error ? err.message : 'Failed to load destinations.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { destinations, loading, error };
}

export function useDestination(slug: string | undefined) {
  const [destination, setDestination] = useState<PublicDestination | null>(null);
  const [featuredTour, setFeaturedTour] = useState<DestinationDetail['featured_tour']>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const data = await fetchDestinationBySlug(slug);
        if (active) {
          setDestination(data ? mapDestination(data) : null);
          setFeaturedTour(data?.featured_tour ?? null);
        }
      } catch (err) {
        console.error(`Failed to load destination "${slug}" from Supabase:`, err);
        if (active) setError(err instanceof Error ? err.message : 'Failed to load destination.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  return { destination, featuredTour, loading, error };
}

// ============ HOME PAGE CONTENT ============
// Editable via Admin → Home Page (src/pages/admin/AdminHome.tsx), backed by
// the home_content/home_stats/home_features tables. The constants below are
// a neutral fallback for the brief window before the first fetch resolves
// (or a network failure) — not a second source of business content; the
// database row is always preferred once it loads.

const HOME_CONTENT_FALLBACK: Omit<HomeContentRow, 'id' | 'updated_at'> = {
  hero_eyebrow: 'Explore the Wild. Discover Yourself.',
  hero_heading_line1: 'Planning a Safari',
  hero_heading_line2: "Shouldn't Be a Gamble",
  hero_description: 'Experience the beauty of Africa with Alcka Safaris & Tours. Where every journey is crafted with passion and care.',
  hero_primary_button_text: 'Explore Tours',
  hero_primary_button_link: '/tours',
  hero_secondary_button_text: 'Learn More',
  hero_secondary_button_link: '/about',
  hero_image_url: null,
  hero_image_alt: 'Elephant walking through the savanna at sunset beside an acacia tree',
  hero_video_url: null,
  mission_eyebrow: 'Our Mission',
  mission_heading: 'Connecting travelers with the true beauty of Rwanda',
  mission_description: 'Alcka Safaris & Tours creates unforgettable journeys through the Land of a Thousand Hills. We connect travelers with breathtaking landscapes, incredible wildlife, vibrant culture, and genuine Rwandan hospitality — while championing sustainable tourism that gives back to communities and conservation.',
  mission_link_text: 'Learn more about us',
  mission_image_1_url: null,
  mission_image_1_alt: 'Sunset over Lake Kivu',
  mission_image_2_url: null,
  mission_image_2_alt: 'Giraffes in the Akagera savanna',
  mission_badge_value: '10+',
  mission_badge_label: 'Years of journeys',
  features_eyebrow: 'Why Travel With Us',
  features_title: 'Every detail crafted for an extraordinary journey',
  features_description: 'From expert local guides to luxury transport and 24/7 support, we handle every detail so you can simply experience Rwanda.',
  features_cta_text: 'Discover more reasons to choose us',
  tours_eyebrow: 'Tour Packages',
  tours_title: 'Signature journeys through Rwanda',
  tours_description: 'Handcrafted itineraries from gorilla trekking to luxury highlights — each one fully customizable to you.',
  tours_cta_text: 'View all tours',
  destinations_eyebrow: 'Destinations',
  destinations_title: 'Where will Rwanda take you?',
  destinations_description: 'From misty volcanoes to savanna plains, ancient rainforest to Great Lakes — Rwanda packs extraordinary diversity into one small country.',
  testimonials_eyebrow: 'Traveler Stories',
  testimonials_title: 'Loved by travelers worldwide',
  testimonials_description: 'Real words from guests who have explored Rwanda with us.',
  testimonials_bg_image_url: null,
  cta_heading: 'Your Rwandan adventure begins here',
  cta_description: 'Tell us your dream trip and our team will craft a personalized itinerary — no obligation, just inspiration.',
  cta_bg_image_url: null,
  cta_primary_button_text: 'Book Your Adventure',
  cta_primary_button_link: '/booking',
  cta_secondary_button_text: 'Talk to Us',
  cta_secondary_button_link: '/contact',
};

export function useHomeContent(): HomeContentRow & { loading: boolean } {
  const [content, setContent] = useState<HomeContentRow>({
    id: '',
    updated_at: '',
    ...HOME_CONTENT_FALLBACK,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase.from('home_content').select('*').maybeSingle();
        if (error) throw error;
        if (active && data) {
          const row = data as HomeContentRow;
          // Merge field-by-field rather than replacing wholesale: a row that
          // only has some fields filled in should still fall back to the
          // defaults for the rest, not go blank for anything not yet set.
          const merged = { ...row };
          for (const key of Object.keys(HOME_CONTENT_FALLBACK) as (keyof typeof HOME_CONTENT_FALLBACK)[]) {
            if (merged[key] == null) merged[key] = HOME_CONTENT_FALLBACK[key];
          }
          setContent(merged);
        }
      } catch (err) {
        console.error('Failed to load home page content from Supabase, using defaults:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { ...content, loading };
}

const HOME_STATS_FALLBACK: HomeStatRow[] = [
  { id: 'years', value: 10, suffix: '+', label: 'Years Experience', icon: null, sort_order: 0, is_active: true, created_at: '', updated_at: '' },
  { id: 'travelers', value: 5000, suffix: '+', label: 'Happy Travelers', icon: null, sort_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: 'satisfaction', value: 98, suffix: '%', label: 'Customer Satisfaction', icon: null, sort_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: 'tours', value: 150, suffix: '+', label: 'Custom Tours', icon: null, sort_order: 3, is_active: true, created_at: '', updated_at: '' },
];

export function useHomeStats(): HomeStatRow[] {
  const [items, setItems] = useState<HomeStatRow[]>(HOME_STATS_FALLBACK);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('home_stats')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (active) setItems((data as HomeStatRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load home stats from Supabase, showing fallback:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return items;
}

const HOME_FEATURES_FALLBACK: HomeFeatureRow[] = [
  { id: 'guides', icon: 'Compass', title: 'Expert Local Guides', description: 'Our Rwandan guides know every trail, village, and viewpoint. Their deep local knowledge turns a good trip into an unforgettable one.', sort_order: 0, is_active: true, created_at: '', updated_at: '' },
  { id: 'itineraries', icon: 'Route', title: 'Personalized Itineraries', description: 'No two journeys are the same. We tailor every detail — pace, activities, accommodations — to your interests and travel style.', sort_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: 'transport', icon: 'Car', title: 'Luxury Transportation', description: 'Travel in comfort in our fleet of modern 4x4 safari vehicles with air conditioning, charging ports, and panoramic windows.', sort_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: 'support', icon: 'Clock', title: '24/7 Customer Support', description: 'From your first inquiry to your final farewell, our team is available around the clock to ensure everything runs smoothly.', sort_order: 3, is_active: true, created_at: '', updated_at: '' },
  { id: 'safety', icon: 'ShieldCheck', title: 'Safe & Secure Travel', description: "Your safety is our highest priority. We operate to the strictest standards in one of Africa's safest countries.", sort_order: 4, is_active: true, created_at: '', updated_at: '' },
  { id: 'ecofriendly', icon: 'Leaf', title: 'Eco-Friendly Tourism', description: 'We partner with conservation initiatives and local communities so your visit supports the people and wildlife of Rwanda.', sort_order: 5, is_active: true, created_at: '', updated_at: '' },
];

export function useHomeFeatures(): HomeFeatureRow[] {
  const [items, setItems] = useState<HomeFeatureRow[]>(HOME_FEATURES_FALLBACK);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('home_features')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (active) setItems((data as HomeFeatureRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load home features from Supabase, showing fallback:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return items;
}

// ============ ABOUT PAGE CONTENT ============
// Editable via Admin → About Page, backed by about_content/about_values.

const ABOUT_CONTENT_FALLBACK: Omit<AboutContentRow, 'id' | 'updated_at'> = {
  hero_eyebrow: 'About Us',
  hero_title: 'A locally owned team devoted to the real Rwanda',
  hero_subtitle: 'Founded by passionate Rwandan travel enthusiasts who believe every visitor deserves to experience the true beauty of Rwanda beyond the ordinary.',
  hero_image_url: null,
  hero_image_alt: 'Travelers on a Rwandan safari',
  story_eyebrow: 'Our Story',
  story_heading: "Born from a love of Rwanda's landscapes and people",
  story_paragraph_1: 'Alcka Safaris & Tours was founded by passionate Rwandan travel enthusiasts who believe every visitor deserves to experience the true beauty of Rwanda beyond the ordinary.',
  story_paragraph_2: "Our team specializes in authentic travel experiences, luxury safaris, cultural immersion, and personalized adventures that celebrate Rwanda's wildlife, people, history, and natural wonders.",
  story_paragraph_3: 'We partner with local communities, experienced guides, conservation initiatives, and trusted hospitality providers to ensure every journey creates lasting memories while supporting sustainable tourism.',
  story_paragraph_4: "Whether you dream of trekking mountain gorillas, exploring Kigali's vibrant culture, relaxing by Lake Kivu, or discovering hidden gems across the country, our team is committed to making every moment extraordinary.",
  story_image_url: null,
  story_image_alt: 'Sunset over Lake Kivu',
  story_badge_value: '5000+',
  story_badge_label: 'Happy travelers',
  mission_eyebrow: 'Our Mission',
  mission_heading: 'To create unforgettable journeys through Rwanda',
  mission_description: 'We connect travelers with breathtaking landscapes, incredible wildlife, vibrant culture, and genuine Rwandan hospitality while promoting sustainable tourism.',
  vision_eyebrow: 'Our Vision',
  vision_heading: "Rwanda's most trusted tour company",
  vision_description: "To become the most trusted locally owned tour company in Rwanda and one of East Africa's leading travel brands.",
  values_eyebrow: 'What We Stand For',
  values_title: 'Brand values at the heart of every journey',
  cta_heading: 'Ready to discover the Land of a Thousand Hills?',
  cta_button_text: 'Start planning your journey',
  cta_button_link: '/booking',
  seo_title: null,
  seo_description: null,
};

export function useAboutContent(): AboutContentRow & { loading: boolean } {
  const [content, setContent] = useState<AboutContentRow>({
    id: '',
    updated_at: '',
    ...ABOUT_CONTENT_FALLBACK,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase.from('about_content').select('*').maybeSingle();
        if (error) throw error;
        if (active && data) {
          const row = data as AboutContentRow;
          const merged = { ...row };
          for (const key of Object.keys(ABOUT_CONTENT_FALLBACK) as (keyof typeof ABOUT_CONTENT_FALLBACK)[]) {
            if (merged[key] == null) merged[key] = ABOUT_CONTENT_FALLBACK[key];
          }
          setContent(merged);
        }
      } catch (err) {
        console.error('Failed to load About page content from Supabase, using defaults:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { ...content, loading };
}

const ABOUT_VALUES_FALLBACK: AboutValueRow[] = [
  { id: 'authentic', icon: 'Heart', title: 'Authentic', description: 'We share the real Rwanda, its people, stories, and hidden corners, not a packaged version.', sort_order: 0, is_active: true, created_at: '', updated_at: '' },
  { id: 'sustainable', icon: 'Leaf', title: 'Sustainable', description: 'Every journey supports conservation and local communities so tourism gives back.', sort_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: 'personal', icon: 'Users', title: 'Personal', description: 'Small groups, dedicated guides, and itineraries shaped entirely around you.', sort_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: 'trusted', icon: 'Globe', title: 'Trusted', description: 'A decade of experience and thousands of happy travelers trust us with their dreams.', sort_order: 3, is_active: true, created_at: '', updated_at: '' },
];

export function useAboutValues(): AboutValueRow[] {
  const [items, setItems] = useState<AboutValueRow[]>(ABOUT_VALUES_FALLBACK);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('about_values')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (active) setItems((data as AboutValueRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load About values from Supabase, showing fallback:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return items;
}

export function useTeamMembers(): TeamMemberRow[] {
  const [items, setItems] = useState<TeamMemberRow[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('team_members')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });
        if (error) throw error;
        if (active) setItems((data as TeamMemberRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load team members from Supabase:', err);
      }
    })();
    return () => { active = false; };
  }, []);

  return items;
}

// ============ WHY CHOOSE US PAGE CONTENT ============

const WHY_CHOOSE_US_CONTENT_FALLBACK: Omit<WhyChooseUsContentRow, 'id' | 'updated_at'> = {
  hero_eyebrow: 'Why Choose Us',
  hero_title: 'Six reasons travelers trust Alcka Safaris & Tours',
  hero_subtitle: 'We have spent a decade perfecting the art of Rwandan travel, here is what sets us apart.',
  hero_image_url: null,
  hero_image_alt: 'Safari jeep on a Rwandan savanna trail',
  difference_eyebrow: 'The Alcka Safaris & Tours Difference',
  difference_title: 'Premium service at every step of your journey',
  difference_description: 'From the moment you inquire to the day you fly home, we obsess over the details so you can be fully present.',
  steps_eyebrow: 'How It Works',
  steps_title: 'Four simple steps to your dream trip',
  steps: [
    { num: '01', title: 'Share Your Vision', text: 'Tell us your dreams, dates, and travel style through a quick inquiry.' },
    { num: '02', title: 'Receive Your Itinerary', text: 'We craft a personalized day-by-day plan and refine it with you until it is perfect.' },
    { num: '03', title: 'Travel With Ease', text: 'Your private guide handles every detail while you simply enjoy Rwanda.' },
    { num: '04', title: 'Return With Memories', text: 'Come home with stories, photos, and friendships that last a lifetime.' },
  ],
  cta_heading: 'Experience the Alcka Safaris & Tours difference for yourself',
  cta_button_text: 'Plan your journey',
  cta_button_link: '/booking',
  seo_title: null,
  seo_description: null,
};

export function useWhyChooseUsContent(): WhyChooseUsContentRow & { loading: boolean } {
  const [content, setContent] = useState<WhyChooseUsContentRow>({
    id: '',
    updated_at: '',
    ...WHY_CHOOSE_US_CONTENT_FALLBACK,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase.from('why_choose_us_content').select('*').maybeSingle();
        if (error) throw error;
        if (active && data) {
          const row = data as WhyChooseUsContentRow;
          const merged = { ...row };
          type TextKey = Exclude<keyof typeof WHY_CHOOSE_US_CONTENT_FALLBACK, 'steps'>;
          for (const key of Object.keys(WHY_CHOOSE_US_CONTENT_FALLBACK).filter((k) => k !== 'steps') as TextKey[]) {
            if (merged[key] == null) merged[key] = WHY_CHOOSE_US_CONTENT_FALLBACK[key];
          }
          if (!merged.steps || merged.steps.length === 0) merged.steps = WHY_CHOOSE_US_CONTENT_FALLBACK.steps;
          setContent(merged);
        }
      } catch (err) {
        console.error('Failed to load Why Choose Us content from Supabase, using defaults:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { ...content, loading };
}

// ============ TOURS PAGE CONTENT ============

const TOURS_CONTENT_FALLBACK: Omit<ToursContentRow, 'id' | 'updated_at'> = {
  hero_eyebrow: 'Tour Packages',
  hero_title: 'Find your perfect Rwandan journey',
  hero_subtitle: 'Each itinerary is fully customizable — adjust the pace, upgrade your stay, or combine tours to build your dream trip.',
  hero_image_url: null,
  hero_image_alt: 'Giraffes crossing the Rwandan savanna',
  seo_title: null,
  seo_description: null,
};

export function useToursContent(): ToursContentRow & { loading: boolean } {
  const [content, setContent] = useState<ToursContentRow>({
    id: '',
    updated_at: '',
    ...TOURS_CONTENT_FALLBACK,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase.from('tours_content').select('*').maybeSingle();
        if (error) throw error;
        if (active && data) {
          const row = data as ToursContentRow;
          const merged = { ...row };
          type TextKey = keyof typeof TOURS_CONTENT_FALLBACK;
          for (const key of Object.keys(TOURS_CONTENT_FALLBACK) as TextKey[]) {
            if (merged[key] == null) merged[key] = TOURS_CONTENT_FALLBACK[key];
          }
          setContent(merged);
        }
      } catch (err) {
        console.error('Failed to load Tours page content from Supabase, using defaults:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  return { ...content, loading };
}

// ============ SHARED PAGE HERO BANNERS ============
// Blog, FAQ, Destinations, Booking, Contact, Connect, Gallery — see
// supabase/migrations/20261009020000_page_heroes_cms.sql. Home, About, Why
// Choose Us, and Tours have their own dedicated content hooks above.

const PAGE_HERO_FALLBACKS: Record<PageHeroSlug, Omit<PageHeroRow, 'id' | 'slug' | 'updated_at'>> = {
  blog: {
    hero_eyebrow: 'Blog', hero_title: 'Stories from the Land of a Thousand Hills',
    hero_subtitle: 'Travel tips, conservation stories, and tales from the road — straight from the heart of Rwanda.',
    hero_image_url: null, hero_image_alt: 'Sunlight through a Rwandan forest trail',
  },
  faq: {
    hero_eyebrow: 'FAQ', hero_title: 'Questions, answered',
    hero_subtitle: "Everything you need to know before traveling to Rwanda. Can't find your answer? Reach out and we'll be glad to help.",
    hero_image_url: null, hero_image_alt: 'Sunlight through a Rwandan forest trail',
  },
  destinations: {
    hero_eyebrow: 'Destinations', hero_title: 'Explore the Land of a Thousand Hills',
    hero_subtitle: 'From misty volcanoes and ancient rainforest to savanna plains and Great Lakes — discover the places that make Rwanda unforgettable.',
    hero_image_url: null, hero_image_alt: 'Aerial view of Rwandan rainforest',
  },
  booking: {
    hero_eyebrow: 'Book Your Adventure', hero_title: 'Start planning your Rwandan journey',
    hero_subtitle: 'Share a few details and our team will craft a personalized itinerary within 24 hours — no obligation, just inspiration.',
    hero_image_url: null, hero_image_alt: 'Travelers in a safari jeep',
  },
  contact: {
    hero_eyebrow: 'Contact', hero_title: null, hero_subtitle: null,
    hero_image_url: null, hero_image_alt: 'Kigali cityscape by day',
  },
  connect: {
    hero_eyebrow: 'Travel better, explore more', hero_title: null,
    hero_subtitle: 'Everything you need to start your Rwandan journey, one tap away.',
    hero_image_url: null, hero_image_alt: 'Kigali cityscape by day',
  },
  gallery: {
    hero_eyebrow: 'Gallery', hero_title: 'Rwanda in pictures',
    hero_subtitle: 'A glimpse of the landscapes, wildlife, and culture that await you.',
    hero_image_url: null, hero_image_alt: 'Canopy walkway bridge in Nyungwe forest',
  },
  services: {
    hero_eyebrow: 'Our Services', hero_title: 'Everything you need for your Rwanda trip',
    hero_subtitle: 'From airport pickup to private guides and transport — one trusted local team takes care of every detail.',
    hero_image_url: null, hero_image_alt: 'Safari vehicle on a Rwandan road',
  },
};

export function usePageHero(slug: PageHeroSlug): PageHeroRow & { loading: boolean } {
  const fallback = PAGE_HERO_FALLBACKS[slug];
  const [content, setContent] = useState<PageHeroRow>({ id: '', slug, updated_at: '', ...fallback });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const { data, error } = await supabase.from('page_heroes').select('*').eq('slug', slug).maybeSingle();
        if (error) throw error;
        if (active && data) {
          const row = data as PageHeroRow;
          const merged = { ...row };
          type TextKey = keyof typeof fallback;
          for (const key of Object.keys(fallback) as TextKey[]) {
            if (merged[key] == null) merged[key] = fallback[key];
          }
          setContent(merged);
        }
      } catch (err) {
        console.error(`Failed to load page hero "${slug}" from Supabase, using defaults:`, err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug, fallback]);

  return { ...content, loading };
}

// ============ LEGAL PAGES ============

const LEGAL_PAGE_FALLBACKS: Record<string, Omit<LegalPageRow, 'id' | 'updated_at'>> = {
  'terms-conditions': {
    slug: 'terms-conditions',
    title: 'Terms & Conditions',
    updated_label: 'This page was last reviewed on the date this site was published.',
    seo_description: null,
    content: `
      <p>These Terms & Conditions govern your use of this website and any tour booking request submitted through it. By submitting a booking or contact form, you agree to the terms described below.</p>
      <h2>Booking requests</h2>
      <p>Submitting the booking form on this site sends a request for a trip to our team, it is not a confirmed reservation. A booking is only confirmed once our team has contacted you directly and you have agreed on an itinerary, price, and payment terms.</p>
      <h2>Pricing</h2>
      <p>Prices shown on this site are in US dollars, per person, and are a guide: the final price may change with group size, season, accommodation choice, and permit availability. Tours shown as "Price on request" are quoted individually. Your price is confirmed in writing by our team before any payment is made.</p>
      <h2>Cancellations and changes</h2>
      <p>Cancellation policies, deposit requirements, and rescheduling terms will be confirmed directly with you as part of finalizing your booking, since they can vary by tour and season.</p>
      <h2>Website use</h2>
      <p>Content on this website, including text, images, and tour descriptions, belongs to {{site_name}} or its licensors and may not be reproduced without permission.</p>
      <h2>Contact</h2>
      <p>Questions about these terms can be sent to <a href="mailto:{{email}}">{{email}}</a>.</p>
      <p class="legal-notice"><strong>Note:</strong> this is placeholder terms text, not a finalized legal contract. Real cancellation policies, liability terms, and payment conditions must be written and reviewed by qualified legal counsel before this site is relied on for real bookings.</p>
    `,
  },
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    updated_label: 'This page was last reviewed on the date this site was published.',
    seo_description: null,
    content: `
      <p>This Privacy Policy explains what information {{site_name}} ("we", "us") collects through this website and how it is used. It covers only the data this site actually collects, through the booking form, contact form, newsletter signup, and basic visitor analytics, described honestly below.</p>
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Booking requests:</strong> name, email, phone, travel dates, group size, budget, and any details you share about your trip.</li>
        <li><strong>Contact form:</strong> name, email, and the content of your message.</li>
        <li><strong>Newsletter signup:</strong> your email address only.</li>
        <li><strong>Basic visitor analytics:</strong> we use Google Analytics and a first-party pageview log to understand which pages are visited and how often. Neither stores your name, email, or any other personally identifying information, and the first-party log does not use cookies or track you across visits.</li>
      </ul>
      <p>We do not use advertising cookies on this site, and we do not sell your data to third parties.</p>
      <h2>How we use it</h2>
      <p>We use the information you submit to respond to booking requests and messages, and to send newsletter updates to subscribers who opt in. We use analytics data only in aggregate, to understand site usage and improve the website. We do not use your information for any other purpose.</p>
      <h2>Data storage</h2>
      <p>Submissions are stored securely in our database provider (Supabase) and are only accessible to authorized staff of {{site_name}}.</p>
      <h2>Your rights</h2>
      <p>You can ask us to access, correct, or delete your personal information, or unsubscribe from the newsletter, at any time by contacting us at <a href="mailto:{{email}}">{{email}}</a>.</p>
      <p class="legal-notice"><strong>Note:</strong> this is placeholder policy text describing this website's actual current data practices. It has not been reviewed by a lawyer and should be reviewed by qualified legal counsel, ideally one familiar with Rwandan data protection law, before this site is relied on for real bookings.</p>
    `,
  },
  'cookie-policy': {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    updated_label: 'This page was last reviewed on the date this site was published.',
    seo_description: null,
    content: `
      <p>This page describes what this website actually stores in your browser today. It does not describe hypothetical future tracking, only what is currently implemented.</p>
      <h2>What we use</h2>
      <ul>
        <li><strong>Authentication session (admin only):</strong> when a staff member logs into the admin dashboard, a session token is stored in the browser to keep them signed in. This does not apply to regular site visitors.</li>
        <li><strong>Analytics:</strong> this site uses Google Analytics (a cookie-based tool) to understand visitor traffic. It also logs basic pageview data (page path and a temporary, non-identifying per-tab session id) directly to our own database, without cookies, to show us which pages are popular — this data cannot be linked back to you personally.</li>
      </ul>
      <h2>What we don't use</h2>
      <p>This site does not use advertising cookies or third-party tracking/retargeting scripts.</p>
      <h2>Changes</h2>
      <p>If additional analytics or marketing tools are added to this site in the future, this page will be updated to reflect them, and consent will be requested where required by law.</p>
      <h2>Contact</h2>
      <p>Questions about this policy can be sent to <a href="mailto:{{email}}">{{email}}</a>.</p>
      <p class="legal-notice"><strong>Note:</strong> this page reflects the site's actual current implementation as of this writing. It should still be reviewed by qualified legal counsel, and updated immediately if further analytics or marketing tools are added.</p>
    `,
  },
};

export function useLegalPage(slug: string): LegalPageRow & { loading: boolean } {
  const fallback = LEGAL_PAGE_FALLBACKS[slug];
  const [page, setPage] = useState<LegalPageRow>({ id: '', updated_at: '', ...fallback });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase.from('legal_pages').select('*').eq('slug', slug).maybeSingle();
        if (error) throw error;
        if (active && data) setPage(data as LegalPageRow);
      } catch (err) {
        console.error(`Failed to load legal page "${slug}" from Supabase, using defaults:`, err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [slug]);

  return { ...page, loading };
}

export { galleryCategories };
export type { PublicTour, PublicDestination };
