import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES } from '../upload';
import type { AboutContentRow, AboutValueRow, TeamMemberRow } from '../types';

// Public reads go through useAboutContent()/useAboutValues() in
// lib/hooks.ts. Images reuse the site-content bucket created for the Home
// page CMS - no new bucket needed.

export async function fetchAboutContent(): Promise<AboutContentRow | null> {
  const { data, error } = await supabase.from('about_content').select('*').maybeSingle();
  if (error) throw error;
  return data as AboutContentRow | null;
}

export async function updateAboutContent(updates: Partial<AboutContentRow>): Promise<void> {
  const { error } = await supabase
    .from('about_content')
    .update(updates)
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}

export async function uploadAboutImage(file: File, folder: string): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file, folder);
  const { error } = await supabase.storage.from('site-content').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('site-content').getPublicUrl(path);
  return data.publicUrl;
}

export async function fetchAllAboutValuesAdmin(): Promise<AboutValueRow[]> {
  const { data, error } = await supabase.from('about_values').select('*').order('sort_order', { ascending: true });
  if (error) throw error;
  return data as AboutValueRow[];
}

export async function createAboutValue(input: { icon: string; title: string; description: string; sort_order: number }): Promise<AboutValueRow> {
  const { data, error } = await supabase.from('about_values').insert(input).select().single();
  if (error) throw error;
  return data as AboutValueRow;
}

export async function updateAboutValue(id: string, updates: Partial<AboutValueRow>): Promise<void> {
  const { error } = await supabase.from('about_values').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteAboutValue(id: string): Promise<void> {
  const { error } = await supabase.from('about_values').delete().eq('id', id);
  if (error) throw error;
}

// ============ TEAM MEMBERS (list) ============

export async function fetchAllTeamMembersAdmin(): Promise<TeamMemberRow[]> {
  const { data, error } = await supabase.from('team_members').select('*').order('sort_order', { ascending: true });
  if (error) throw error;
  return data as TeamMemberRow[];
}

export async function createTeamMember(input: Partial<TeamMemberRow> & { full_name: string; role: string; sort_order: number }): Promise<TeamMemberRow> {
  const { data, error } = await supabase.from('team_members').insert(input).select().single();
  if (error) throw error;
  return data as TeamMemberRow;
}

export async function updateTeamMember(id: string, updates: Partial<TeamMemberRow>): Promise<void> {
  const { error } = await supabase.from('team_members').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteTeamMember(id: string): Promise<void> {
  const { error } = await supabase.from('team_members').delete().eq('id', id);
  if (error) throw error;
}
