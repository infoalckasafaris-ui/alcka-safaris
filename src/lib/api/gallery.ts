import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type { GalleryRow } from '../types';

// ============ PUBLIC ============

export async function fetchGallery(): Promise<GalleryRow[]> {
  const { data, error } = await supabase
    .from('gallery')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as GalleryRow[];
}

// ============ ADMIN ============

export async function fetchGalleryAdmin(): Promise<GalleryRow[]> {
  return fetchGallery();
}

export async function addGalleryImage(
  imageUrl: string,
  altText: string,
  category: string,
  isFeatured = false
): Promise<GalleryRow> {
  const { data, error } = await supabase
    .from('gallery')
    .insert({ image_url: imageUrl, alt_text: altText, category, is_featured: isFeatured })
    .select()
    .single();
  if (error) throw error;
  return data as GalleryRow;
}

export async function updateGalleryImage(
  id: string,
  updates: Partial<GalleryRow>
): Promise<void> {
  const { error } = await supabase.from('gallery').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteGalleryImage(id: string): Promise<void> {
  const { error } = await supabase.from('gallery').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadGalleryImage(file: File): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file);
  const { error } = await supabase.storage.from('gallery').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('gallery').getPublicUrl(path);
  return data.publicUrl;
}
