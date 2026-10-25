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

  // arrival_date/departure_date are optional in the UI (not marked
  // required) but are real `date` columns in Postgres, which reject an
  // empty string ("") even though they happily accept NULL. The booking
  // form always holds these as '' when left blank, so every submission
  // with no travel dates yet (a very normal first-inquiry scenario) was
  // failing outright with a 400 "invalid input syntax for type date"
  // before this fix — no booking row, no email, nothing, confirmed via a
  // real end-to-end submission test.
  const arrival_date = input.arrival_date || undefined;
  const departure_date = input.departure_date || undefined;

  // Deliberately NOT using .select() here. `bookings` has no anon SELECT
  // policy (by design — anyone with the anon key would otherwise be able to
  // read every customer's contact details), and Postgres/PostgREST enforce
  // SELECT-level RLS on an INSERT's RETURNING clause too. Requesting a
  // representation back would make every single public booking submission
  // fail with a silent RLS error — which is exactly what was happening
  // before this fix (the id is generated here instead, so the confirmation
  // screen doesn't need a round trip to read the row back).
  const id = crypto.randomUUID();
  const { error } = await supabase.from('bookings').insert({ ...input, arrival_date, departure_date, id });
  if (error) throw error;

  const booking: BookingRow = {
    id,
    customer_id: null,
    tour_id: input.tour_id ?? null,
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    country: input.country ?? null,
    arrival_date: input.arrival_date ?? null,
    departure_date: input.departure_date ?? null,
    adults: input.adults,
    children: input.children,
    preferred_tour: input.preferred_tour ?? null,
    budget_range: input.budget_range ?? null,
    accommodation: input.accommodation ?? null,
    transportation: input.transportation ?? null,
    special_requests: input.special_requests ?? null,
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  // Best-effort email notification (admin + customer), sent server-side via
  // the send-booking-email edge function. The booking above already
  // succeeded; a failure here (missing Resend secret, network issue, etc.)
  // must never surface to the customer as a booking failure.
  try {
    await supabase.functions.invoke('send-booking-email', { body: { bookingId: booking.id, event: 'created' } });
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

const CUSTOMER_NOTIFIED_STATUSES: BookingRow['status'][] = ['confirmed', 'cancelled', 'completed'];

export async function updateBookingStatus(
  id: string,
  status: BookingRow['status']
): Promise<void> {
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
  if (error) throw error;

  // Best-effort customer notification for status changes that matter to
  // them. A failure here must never surface as a failure to update the
  // booking — the status change above already succeeded.
  if (CUSTOMER_NOTIFIED_STATUSES.includes(status)) {
    try {
      await supabase.functions.invoke('send-booking-email', { body: { bookingId: id, event: status } });
    } catch (emailError) {
      console.error('Booking status email notification failed (status was still updated):', emailError);
    }
  }
}

export async function deleteBooking(id: string): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}
