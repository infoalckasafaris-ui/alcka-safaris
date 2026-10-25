import { supabase } from '../supabase';
import type { ServiceRow } from '../types';

// Public reads go through useServices() in lib/hooks.ts (active rows only).
// Admin reads here see every row, active or not.

export async function fetchAllServicesAdmin(): Promise<ServiceRow[]> {
  const { data, error } = await supabase.from('services').select('*').order('sort_order', { ascending: true });
  if (error) throw error;
  return data as ServiceRow[];
}

export async function createService(input: { icon: string; title: string; description: string; sort_order: number }): Promise<ServiceRow> {
  const { data, error } = await supabase.from('services').insert(input).select().single();
  if (error) throw error;
  return data as ServiceRow;
}

export async function updateService(id: string, updates: Partial<ServiceRow>): Promise<void> {
  const { error } = await supabase.from('services').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteService(id: string): Promise<void> {
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw error;
}
