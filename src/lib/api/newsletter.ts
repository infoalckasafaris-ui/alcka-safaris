import { supabase } from '../supabase';
import type { NewsletterSubscriberRow } from '../types';

// ============ PUBLIC ============

export async function subscribeNewsletter(email: string): Promise<void> {
  const { error } = await supabase.from('newsletter_subscribers').insert({ email });
  // Unique-violation (already subscribed) is not an error from the visitor's
  // perspective — they end up subscribed either way.
  if (error && error.code !== '23505') throw error;
}

// ============ ADMIN ============

export async function fetchNewsletterAdmin(): Promise<NewsletterSubscriberRow[]> {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as NewsletterSubscriberRow[];
}

export async function deleteNewsletterSubscriber(id: string): Promise<void> {
  const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
  if (error) throw error;
}
