// Sends booking notification/confirmation emails via Resend right after a
// new booking is saved. Called by the client (see
// src/lib/api/bookings.ts) immediately after a successful insert into
// `bookings` - a failure in this function must never undo or fail that
// booking; it's a best-effort side effect only.
//
// Runs with the service role key (auto-provided by Supabase to every edge
// function) so it can read the full booking row and the company's contact
// email from `settings` regardless of RLS - both tables restrict direct
// reads to admins for anonymous/public clients.
//
// Required secrets (set with `supabase secrets set NAME=value`):
//   RESEND_API_KEY     - from https://resend.com/api-keys. If unset, this
//                        function no-ops (logs and returns 200) rather
//                        than pretending an email was sent.
//   RESEND_FROM_EMAIL  - a sender address on a domain verified in Resend
//                        (e.g. bookings@alckasafaris.com). Falls back to
//                        Resend's own shared test address
//                        "onboarding@resend.dev", which Resend restricts
//                        to delivering only to the Resend account's own
//                        verified email - fine for testing, not for real
//                        customers. Set this before relying on it in
//                        production.
//
// Auto-provided by Supabase (no setup needed): SUPABASE_URL,
// SUPABASE_SERVICE_ROLE_KEY.
//
// Deploy: supabase functions deploy send-booking-email

import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
const RESEND_FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL') ?? 'onboarding@resend.dev';

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: RESEND_FROM_EMAIL, to, subject, html }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error (${res.status}): ${body}`);
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  if (!RESEND_API_KEY) {
    console.error('send-booking-email: RESEND_API_KEY is not set - skipping booking emails.');
    return new Response(JSON.stringify({ sent: false, reason: 'RESEND_API_KEY not configured' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let bookingId: string | undefined;
  try {
    const body = await req.json();
    bookingId = body?.bookingId;
  } catch {
    return new Response(JSON.stringify({ sent: false, reason: 'Invalid JSON body' }), { status: 400 });
  }
  if (!bookingId) {
    return new Response(JSON.stringify({ sent: false, reason: 'Missing bookingId' }), { status: 400 });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .maybeSingle();
  if (bookingError || !booking) {
    console.error('send-booking-email: booking not found', bookingId, bookingError);
    return new Response(JSON.stringify({ sent: false, reason: 'Booking not found' }), { status: 200 });
  }

  const { data: settings } = await supabase.from('settings').select('company_name, email').maybeSingle();
  const companyName = (settings?.company_name ?? 'Alcka Safaris').trim();
  const adminEmail: string | undefined = settings?.email;

  let tourLabel = booking.preferred_tour || 'Not specified';
  if (booking.tour_id) {
    const { data: tour } = await supabase.from('tours').select('title').eq('id', booking.tour_id).maybeSingle();
    if (tour?.title) tourLabel = tour.title;
  }

  const reference = String(booking.id).slice(0, 8).toUpperCase();
  const submittedAt = new Date(booking.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

  const adminRows: [string, string][] = [
    ['Reference', `#${reference}`],
    ['Customer', booking.full_name],
    ['Email', booking.email],
    ['Phone', booking.phone],
    ['Country', booking.country || 'Not provided'],
    ['Tour', tourLabel],
    ['Arrival date', booking.arrival_date || 'Not provided'],
    ['Departure date', booking.departure_date || 'Not provided'],
    ['Travelers', `${booking.adults} adults, ${booking.children} children`],
    ['Budget range', booking.budget_range || 'Not provided'],
    ['Special requests', booking.special_requests || 'None'],
    ['Submitted', submittedAt],
  ];
  const adminHtml = `
    <h2>New booking request</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      ${adminRows.map(([k, v]) => `<tr><td style="font-weight:600;color:#555">${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`).join('')}
    </table>
  `;

  const customerHtml = `
    <p>Hi ${escapeHtml(booking.full_name.split(' ')[0])},</p>
    <p>Your booking request has been received. Thank you for reaching out to ${escapeHtml(companyName)} &mdash; our team will review your trip details and follow up with a personalized itinerary within 24 hours.</p>
    <p>
      <strong>Reference:</strong> #${reference}<br/>
      <strong>Tour:</strong> ${escapeHtml(tourLabel)}<br/>
      ${booking.arrival_date ? `<strong>Arrival:</strong> ${escapeHtml(booking.arrival_date)}<br/>` : ''}
      <strong>Travelers:</strong> ${booking.adults} adults, ${booking.children} children
    </p>
    <p>This is a booking request, not a confirmed reservation &mdash; we will be in touch shortly to finalize the details.</p>
    <p>${escapeHtml(companyName)}${adminEmail ? ` &middot; ${escapeHtml(adminEmail)}` : ''}</p>
  `;

  const results = { adminSent: false, customerSent: false };

  if (adminEmail) {
    try {
      await sendEmail(adminEmail, `New booking request - ${booking.full_name}`, adminHtml);
      results.adminSent = true;
    } catch (err) {
      console.error('send-booking-email: admin notification failed', err);
    }
  } else {
    console.error('send-booking-email: settings.email is not set - skipping admin notification');
  }

  try {
    await sendEmail(booking.email, `We received your booking request - ${companyName}`, customerHtml);
    results.customerSent = true;
  } catch (err) {
    console.error('send-booking-email: customer confirmation failed', err);
  }

  return new Response(JSON.stringify({ sent: true, ...results }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
