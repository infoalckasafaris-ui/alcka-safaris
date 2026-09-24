import { supabase } from '../supabase';
import type { BookingRow, BookingInsert } from '../types';

// ============ PUBLIC ============

export async function createBooking(input: BookingInsert): Promise<BookingRow> {
  // Linking to (or creating) the matching `customers` row by email happens
  // server-side now, via the link_booking_customer trigger — see
  // supabase/migrations/20260901000000_fix_booking_customer_dedup.sql. It
  // used to be done here with a select-then-insert dance, but the anon role
  // can't read the customers table (by design — it holds PII), so the
  // "does this email already exist" check silently always came back empty
  // and created a duplicate customer row on every booking.
  const { data, error } = await supabase
    .from('bookings')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  const booking = data as BookingRow;

  // Best-effort email notification (admin + customer), sent server-side via
  // the send-booking-email edge function. The booking above already
  // succeeded; a failure here (missing Resend secret, network issue, etc.)
  // must never surface to the customer as a booking failure.
  try {
    await supabase.functions.invoke('send-booking-email', { body: { bookingId: booking.id } });
  } catch (emailError) {
    console.error('Booking email notification failed (booking was still saved):', emailError);
  }

  return booking;
}

// ============ ADMIN ============

export async function fetchBookingsAdmin(filters?: {
  status?: string;
  search?: string;
}): Promise<BookingRow[]> {
  let query = supabase.from('bookings').select('*').order('created_at', { ascending: false });
  if (filters?.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters?.search) {
    query = query.or(`full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data as BookingRow[];
}

export async function updateBookingStatus(
  id: string,
  status: BookingRow['status']
): Promise<void> {
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteBooking(id: string): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}
