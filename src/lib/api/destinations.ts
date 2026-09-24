import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type { DestinationRow, DestinationImageRow, DestinationWithImages } from '../types';

export type DestinationInsert = Partial<Omit<DestinationRow, 'id' | 'created_at' | 'updated_at'>> & {
  slug: string;
  name: string;
};

function withSortedImages(d: DestinationWithImages): DestinationWithImages {
  return { ...d, images: (d.images ?? []).sort((a: DestinationImageRow, b: DestinationImageRow) => a.sort_order - b.sort_order) };
}

// ============ PUBLIC (anon) ============

export async function fetchActiveDestinations(): Promise<DestinationWithImages[]> {
  const { data, error } = await supabase
    .from('destinations')
    .select('*, images:destination_images(*)')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data as DestinationWithImages[]).map(withSortedImages);
}

export type FeaturedTourSummary = {
  slug: string;
  title: string;
  tagline: string | null;
  duration_label: string;
  images: { image_url: string }[];
};

export type DestinationDetail = DestinationWithImages & { featured_tour: FeaturedTourSummary | null };

// Joins the featured tour's live data (title/tagline/image) directly in
// this query, rather than the page separately reading it from static
// data — a destination's "Featured Tour" card should always reflect
// whatever the admin currently has set for that tour, never a stale copy.
export async function fetchDestinationBySlug(slug: string): Promise<DestinationDetail | null> {
  const { data, error } = await supabase
    .from('destinations')
    .select('*, images:destination_images(*), featured_tour:tours!featured_tour_id(slug, title, tagline, duration_label, images:tour_images(image_url))')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return withSortedImages(data as unknown as DestinationDetail) as DestinationDetail;
}

// ============ ADMIN ============

export async function fetchAllDestinationsAdmin(): Promise<DestinationWithImages[]> {
  const { data, error } = await supabase
    .from('destinations')
    .select('*, images:destination_images(*)')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data as DestinationWithImages[]).map(withSortedImages);
}

export async function createDestination(input: DestinationInsert): Promise<DestinationRow> {
  const { data, error } = await supabase
    .from('destinations')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as DestinationRow;
}

export async function updateDestination(id: string, updates: Partial<DestinationInsert>): Promise<DestinationRow> {
  const { data, error } = await supabase
    .from('destinations')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as DestinationRow;
}

export async function deleteDestination(id: string): Promise<void> {
  const { error } = await supabase.from('destinations').delete().eq('id', id);
  if (error) throw error;
}

export async function addDestinationImage(
  destinationId: string,
  imageUrl: string,
  altText: string,
  sortOrder: number
): Promise<DestinationImageRow> {
  const { data, error } = await supabase
    .from('destination_images')
    .insert({ destination_id: destinationId, image_url: imageUrl, alt_text: altText, sort_order: sortOrder })
    .select()
    .single();
  if (error) throw error;
  return data as DestinationImageRow;
}

export async function deleteDestinationImage(id: string): Promise<void> {
  const { error } = await supabase.from('destination_images').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadDestinationImage(file: File, destinationSlug: string): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, destinationSlug);
  const { error } = await supabase.storage.from('destination-images').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('destination-images').getPublicUrl(path);
  return data.publicUrl;
}
