// Sends booking-related emails via Resend, using admin-editable templates
// from the `email_templates` table (see supabase/migrations/
// 20260924030000_create_email_templates.sql) rather than hardcoded text -
// the admin can rewrite any of this wording from Admin -> Bookings ->
// Email Templates.
//
// Called by the client (see src/lib/api/bookings.ts) right after a booking
// is created, and again whenever an admin changes a booking's status to
// confirmed/cancelled/completed - a failure in this function must never
// undo or fail that underlying database change; it's a best-effort side
// effect only.
//
// Request body: { bookingId: string, event: 'created' | 'confirmed' | 'cancelled' | 'completed' }
//   - 'created'   -> sends `booking_admin_notification` (to settings.email)
//                    and `booking_received` (to the customer).
//   - other events -> sends `booking_{event}` to the customer only.
//
// Runs with the service role key (auto-provided by Supabase to every edge
// function) so it can read the full booking row, `settings`, and
// `email_templates` regardless of RLS.
//
// Required secrets (set with `supabase secrets set NAME=value`):
//   RESEND_API_KEY     - from https://resend.com/api-keys. If unset, this
//                        function no-ops (logs and returns 200) rather
//                        than pretending an email was sent.
//   RESEND_FROM_EMAIL  - a sender address on a domain verified in Resend.
//                        Falls back to Resend's shared test address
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

const CUSTOMER_EVENTS = ['confirmed', 'cancelled', 'completed'] as const;
type CustomerEvent = (typeof CUSTOMER_EVENTS)[number];

// This function is called from the browser via supabase.functions.invoke(),
// which sends a cross-origin POST with a JSON body - the browser sends a
// preflight OPTIONS request first and will silently block the real POST
// entirely if that preflight doesn't come back with CORS headers. Every
// response (including error responses) needs these headers, not just the
// success path, or the browser rejects it before the caller's code ever
// sees a result.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Templates are stored as plain text (so the admin edits them without
// worrying about HTML) - substitution happens on the raw text, and the
// whole result is HTML-escaped once at the point each field is actually
// used (subject as plain text needs no escaping; the body is converted to
// simple <p>-per-line HTML below).
function renderTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? '');
}

function textToHtml(text: string): string {
  return escapeHtml(text)
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, '<br/>')}</p>`)
    .join('\n');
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
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: corsHeaders });
  }

  if (!RESEND_API_KEY) {
    console.error('send-booking-email: RESEND_API_KEY is not set - skipping booking emails.');
    return new Response(JSON.stringify({ sent: false, reason: 'RESEND_API_KEY not configured' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let bookingId: string | undefined;
  let event: string | undefined;
  try {
    const parsedBody = await req.json();
    bookingId = parsedBody?.bookingId;
    event = parsedBody?.event ?? 'created';
  } catch {
    return new Response(JSON.stringify({ sent: false, reason: 'Invalid JSON body' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
  if (!bookingId) {
    return new Response(JSON.stringify({ sent: false, reason: 'Missing bookingId' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  const { data: booking, error: bookingError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .maybeSingle();
  if (bookingError || !booking) {
    console.error('send-booking-email: booking not found', bookingId, bookingError);
    return new Response(JSON.stringify({ sent: false, reason: 'Booking not found' }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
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

  const vars: Record<string, string> = {
    customer_name: booking.full_name,
    first_name: booking.full_name.split(' ')[0],
    email: booking.email,
    phone: booking.phone,
    country: booking.country || 'Not provided',
    tour: tourLabel,
    arrival_date: booking.arrival_date || 'Not provided',
    departure_date: booking.departure_date || 'Not provided',
    travelers: `${booking.adults} adults, ${booking.children} children`,
    budget_range: booking.budget_range || 'Not provided',
    special_requests: booking.special_requests || 'None',
    reference,
    submitted_at: submittedAt,
    company_name: companyName,
  };

  async function sendFromTemplate(key: string, to: string): Promise<boolean> {
    const { data: template } = await supabase.from('email_templates').select('subject, body').eq('key', key).maybeSingle();
    if (!template) {
      console.error(`send-booking-email: no template found for key "${key}" - skipping.`);
      return false;
    }
    try {
      await sendEmail(to, renderTemplate(template.subject, vars), textToHtml(renderTemplate(template.body, vars)));
      return true;
    } catch (err) {
      console.error(`send-booking-email: failed sending "${key}" to ${to}`, err);
      return false;
    }
  }

  if (event === 'created') {
    const results = { adminSent: false, customerSent: false };
    if (adminEmail) {
      results.adminSent = await sendFromTemplate('booking_admin_notification', adminEmail);
    } else {
      console.error('send-booking-email: settings.email is not set - skipping admin notification');
    }
    results.customerSent = await sendFromTemplate('booking_received', booking.email);
    return new Response(JSON.stringify({ sent: true, ...results }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (CUSTOMER_EVENTS.includes(event as CustomerEvent)) {
    const customerSent = await sendFromTemplate(`booking_${event}`, booking.email);
    return new Response(JSON.stringify({ sent: true, customerSent }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ sent: false, reason: `Unknown event "${event}"` }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
});
