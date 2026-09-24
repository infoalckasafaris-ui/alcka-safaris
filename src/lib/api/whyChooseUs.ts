import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type { WhyChooseUsContentRow } from '../types';

// Public reads go through useWhyChooseUsContent() in lib/hooks.ts. Images
// reuse the site-content bucket created for the Home page CMS.

export async function fetchWhyChooseUsContent(): Promise<WhyChooseUsContentRow | null> {
  const { data, error } = await supabase.from('why_choose_us_content').select('*').maybeSingle();
  if (error) throw error;
  return data as WhyChooseUsContentRow | null;
}

export async function updateWhyChooseUsContent(updates: Partial<WhyChooseUsContentRow>): Promise<void> {
  const { error } = await supabase
    .from('why_choose_us_content')
    .update(updates)
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}

export async function uploadWhyChooseUsImage(file: File, folder: string): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, folder);
  const { error } = await supabase.storage.from('site-content').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('site-content').getPublicUrl(path);
  return data.publicUrl;
}
