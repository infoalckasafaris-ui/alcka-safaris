import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES, assertValidVideoFile, buildVideoPath, MAX_VIDEO_BYTES } from '../upload';
import type { HomeContentRow, HomeStatRow, HomeFeatureRow } from '../types';

// Public reads go through useHomeContent()/useHomeStats()/useHomeFeatures()
// in lib/hooks.ts (query Supabase directly, like every other public hook).

// ============ HOME CONTENT (singleton) ============

export async function fetchHomeContent(): Promise<HomeContentRow | null> {
  const { data, error } = await supabase.from('home_content').select('*').maybeSingle();
  if (error) throw error;
  return data as HomeContentRow | null;
}

export async function updateHomeContent(updates: Partial<HomeContentRow>): Promise<void> {
  const { error } = await supabase
    .from('home_content')
    .update(updates)
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}

export async function uploadHomeImage(file: File, folder: string): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, folder);
  const { error } = await supabase.storage.from('site-content').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('site-content').getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadHomeVideo(file: File, folder: string): Promise<string> {
  assertValidVideoFile(file, MAX_VIDEO_BYTES);
  const path = buildVideoPath(file, folder);
  const { error } = await supabase.storage.from('site-videos').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('site-videos').getPublicUrl(path);
  return data.publicUrl;
}

// ============ HOME STATS (list) ============

export async function fetchAllHomeStatsAdmin(): Promise<HomeStatRow[]> {
  const { data, error } = await supabase.from('home_stats').select('*').order('sort_order', { ascending: true });
  if (error) throw error;
  return data as HomeStatRow[];
}

export async function createHomeStat(input: { value: number; suffix: string; label: string; icon?: string | null; sort_order: number }): Promise<HomeStatRow> {
  const { data, error } = await supabase.from('home_stats').insert(input).select().single();
  if (error) throw error;
  return data as HomeStatRow;
}

export async function updateHomeStat(id: string, updates: Partial<HomeStatRow>): Promise<void> {
  const { error } = await supabase.from('home_stats').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteHomeStat(id: string): Promise<void> {
  const { error } = await supabase.from('home_stats').delete().eq('id', id);
  if (error) throw error;
}

// ============ HOME FEATURES (list) ============

export async function fetchAllHomeFeaturesAdmin(): Promise<HomeFeatureRow[]> {
  const { data, error } = await supabase.from('home_features').select('*').order('sort_order', { ascending: true });
  if (error) throw error;
  return data as HomeFeatureRow[];
}

export async function createHomeFeature(input: { icon: string; title: string; description: string; sort_order: number }): Promise<HomeFeatureRow> {
  const { data, error } = await supabase.from('home_features').insert(input).select().single();
  if (error) throw error;
  return data as HomeFeatureRow;
}

export async function updateHomeFeature(id: string, updates: Partial<HomeFeatureRow>): Promise<void> {
  const { error } = await supabase.from('home_features').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteHomeFeature(id: string): Promise<void> {
  const { error } = await supabase.from('home_features').delete().eq('id', id);
  if (error) throw error;
}
