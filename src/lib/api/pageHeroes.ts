import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type { PageHeroRow } from '../types';

// Shared hero-banner content for pages that only need a banner (Blog, FAQ,
// Destinations, Booking, Contact, Connect, Gallery) — see
// supabase/migrations/20261009020000_page_heroes_cms.sql. Pages that have
// their own full content table (Home, About, Why Choose Us, Tours) are not
// stored here.

export const PAGE_HERO_SLUGS = ['blog', 'faq', 'destinations', 'booking', 'contact', 'connect', 'gallery', 'services'] as const;
export type PageHeroSlug = (typeof PAGE_HERO_SLUGS)[number];

export async function fetchPageHero(slug: PageHeroSlug): Promise<PageHeroRow | null> {
  const { data, error } = await supabase.from('page_heroes').select('*').eq('slug', slug).maybeSingle();
  if (error) throw error;
  return data as PageHeroRow | null;
}

export async function fetchAllPageHeroes(): Promise<PageHeroRow[]> {
  const { data, error } = await supabase.from('page_heroes').select('*').order('slug', { ascending: true });
  if (error) throw error;
  return data as PageHeroRow[];
}

export async function updatePageHero(slug: PageHeroSlug, updates: Partial<PageHeroRow>): Promise<void> {
  const { error } = await supabase.from('page_heroes').update(updates).eq('slug', slug);
  if (error) throw error;
}

export async function uploadPageHeroImage(file: File, slug: PageHeroSlug): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, `page-hero-${slug}`);
  const { error } = await supabase.storage.from('site-content').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('site-content').getPublicUrl(path);
  return data.publicUrl;
}
