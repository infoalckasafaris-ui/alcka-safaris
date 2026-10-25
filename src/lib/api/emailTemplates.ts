import { supabase } from '../supabase';
import type { EmailTemplateRow } from '../types';

// Admin-only - see supabase/migrations/20260924030000_create_email_templates.sql.
// Read/rendered server-side by the send-booking-email edge function.

export async function fetchAllEmailTemplatesAdmin(): Promise<EmailTemplateRow[]> {
  const { data, error } = await supabase.from('email_templates').select('*').order('key', { ascending: true });
  if (error) throw error;
  return data as EmailTemplateRow[];
}

export async function updateEmailTemplate(key: string, updates: { subject: string; body: string }): Promise<void> {
  const { error } = await supabase.from('email_templates').update(updates).eq('key', key);
  if (error) throw error;
}
