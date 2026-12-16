import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type {
  TourRow,
  TourImageRow,
  TourItineraryRow,
  TourWithImages,
  TourInsert,
} from '../types';

// Public reads go through useTours()/useTour() in lib/hooks.ts (which query
// Supabase directly, with a static-data fallback) — there is no separate
// public fetch path here to keep in sync with that one.

// ============ ADMIN ============

export async function fetchAllToursAdmin(): Promise<TourWithImages[]> {
  const { data, error } = await supabase
    .from('tours')
    .select('*, images:tour_images(*), itinerary:tour_itinerary(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as TourWithImages[]).map((t) => ({
    ...t,
    images: (t.images ?? []).sort((a: TourImageRow, b: TourImageRow) => a.sort_order - b.sort_order),
    itinerary: (t.itinerary ?? []).sort((a: TourItineraryRow, b: TourItineraryRow) => a.sort_order - b.sort_order),
  }));
}

export async function createTour(tour: TourInsert): Promise<TourRow> {
  const { data, error } = await supabase
    .from('tours')
    .insert(tour)
    .select()
    .single();
  if (error) throw error;
  return data as TourRow;
}

export async function updateTour(id: string, updates: Partial<TourInsert>): Promise<TourRow> {
  const { data, error } = await supabase
    .from('tours')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as TourRow;
}

export async function deleteTour(id: string): Promise<void> {
  const { error } = await supabase.from('tours').delete().eq('id', id);
  if (error) throw error;
}

export async function addTourImage(
  tourId: string,
  imageUrl: string,
  altText: string,
  sortOrder: number
): Promise<TourImageRow> {
  const { data, error } = await supabase
    .from('tour_images')
    .insert({ tour_id: tourId, image_url: imageUrl, alt_text: altText, sort_order: sortOrder })
    .select()
    .single();
  if (error) throw error;
  return data as TourImageRow;
}

export async function deleteTourImage(id: string): Promise<void> {
  const { error } = await supabase.from('tour_images').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadTourImage(file: File, tourSlug: string): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, tourSlug);
  const { error } = await supabase.storage.from('tour-images').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('tour-images').getPublicUrl(path);
  return data.publicUrl;
}

// ============ ITINERARY DAYS ============

export type ItineraryDayExtras = Partial<Pick<TourItineraryRow, 'subtitle' | 'highlights' | 'overnight'>>;

export async function addTourItineraryDay(
  tourId: string,
  dayNumber: number,
  title: string,
  description: string,
  sortOrder: number,
  extras: ItineraryDayExtras = {}
): Promise<TourItineraryRow> {
  const { data, error } = await supabase
    .from('tour_itinerary')
    .insert({ tour_id: tourId, day_number: dayNumber, title, description, sort_order: sortOrder, ...extras })
    .select()
    .single();
  if (error) throw error;
  return data as TourItineraryRow;
}

export async function updateTourItineraryDay(
  id: string,
  updates: Partial<Pick<TourItineraryRow, 'day_number' | 'title' | 'description' | 'sort_order' | 'subtitle' | 'highlights' | 'overnight'>>
): Promise<void> {
  const { error } = await supabase.from('tour_itinerary').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteTourItineraryDay(id: string): Promise<void> {
  const { error } = await supabase.from('tour_itinerary').delete().eq('id', id);
  if (error) throw error;
}
