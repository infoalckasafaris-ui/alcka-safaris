import { supabase } from '../supabase';
import type { LegalPageRow } from '../types';

// Public reads go through useLegalPage(slug) in lib/hooks.ts.

export async function fetchAllLegalPagesAdmin(): Promise<LegalPageRow[]> {
  const { data, error } = await supabase.from('legal_pages').select('*').order('slug', { ascending: true });
  if (error) throw error;
  return data as LegalPageRow[];
}

export async function updateLegalPage(id: string, updates: Partial<LegalPageRow>): Promise<void> {
  const { error } = await supabase.from('legal_pages').update(updates).eq('id', id);
  if (error) throw error;
}
