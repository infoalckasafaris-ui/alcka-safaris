import { supabase } from '../supabase';
import type { TestimonialRow, FaqRow } from '../types';

// ============ TESTIMONIALS ============

// Public reads go through useTestimonials() in lib/hooks.ts (queries
// Supabase directly, with a static-data fallback).

export async function fetchAllTestimonialsAdmin(): Promise<TestimonialRow[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as TestimonialRow[];
}

export async function createTestimonial(
  input: Omit<TestimonialRow, 'id' | 'status' | 'created_at'>
): Promise<TestimonialRow> {
  const { data, error } = await supabase
    .from('testimonials')
    .insert({ ...input, status: 'pending' })
    .select()
    .single();
  if (error) throw error;
  return data as TestimonialRow;
}

export async function updateTestimonialStatus(
  id: string,
  status: TestimonialRow['status']
): Promise<void> {
  const { error } = await supabase.from('testimonials').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteTestimonial(id: string): Promise<void> {
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) throw error;
}

// ============ FAQS ============

// Public reads go through useFaqs() in lib/hooks.ts (queries Supabase
// directly, with a static-data fallback).

export async function fetchAllFaqsAdmin(): Promise<FaqRow[]> {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as FaqRow[];
}

export async function createFaq(question: string, answer: string, sortOrder: number): Promise<FaqRow> {
  const { data, error } = await supabase
    .from('faqs')
    .insert({ question, answer, sort_order: sortOrder, is_active: true })
    .select()
    .single();
  if (error) throw error;
  return data as FaqRow;
}

export async function updateFaq(id: string, updates: Partial<FaqRow>): Promise<void> {
  const { error } = await supabase.from('faqs').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deleteFaq(id: string): Promise<void> {
  const { error } = await supabase.from('faqs').delete().eq('id', id);
  if (error) throw error;
}
