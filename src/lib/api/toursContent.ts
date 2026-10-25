import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type { ToursContentRow } from '../types';

// Public reads go through useToursContent() in lib/hooks.ts. Images reuse
// the site-content bucket created for the Home page CMS.

export async function fetchToursContent(): Promise<ToursContentRow | null> {
  const { data, error } = await supabase.from('tours_content').select('*').maybeSingle();
  if (error) throw error;
  return data as ToursContentRow | null;
}

export async function updateToursContent(updates: Partial<ToursContentRow>): Promise<void> {
  const { error } = await supabase
    .from('tours_content')
    .update(updates)
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}

export async function uploadToursHeroImage(file: File): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, 'tours-hero');
  const { error } = await supabase.storage.from('site-content').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('site-content').getPublicUrl(path);
  return data.publicUrl;
}
