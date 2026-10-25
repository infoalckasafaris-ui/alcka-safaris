/*
# Admin-editable booking email templates

## Why
Client wants full control over the wording of every booking-related email
(admin notification, customer "request received" confirmation, and the
three status-update emails - confirmed/cancelled/completed) instead of
hardcoded text baked into the edge function. This table holds one row per
email "key", each with a subject and body containing {{placeholder}}
tokens the edge function fills in at send time (see
supabase/functions/send-booking-email/index.ts for the exact placeholder
list per key).

Admin-only table (read AND write) - unlike every other content table in
this schema, there is no public-facing use for this data at all, so there
is no public SELECT policy.
*/

CREATE TABLE IF NOT EXISTS email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_read_email_templates" ON email_templates FOR SELECT
  TO authenticated USING (public.is_admin());

CREATE POLICY "admin_update_email_templates" ON email_templates FOR UPDATE
  TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Seeded content matches what was previously hardcoded in the edge
-- function, converted to {{placeholder}} form, so behavior is unchanged
-- until an admin actually edits one.

INSERT INTO email_templates (key, subject, body) VALUES
(
  'booking_admin_notification',
  'New booking request - {{customer_name}}',
  'New booking request

Reference: #{{reference}}
Customer: {{customer_name}}
Email: {{email}}
Phone: {{phone}}
Country: {{country}}
Tour: {{tour}}
Arrival date: {{arrival_date}}
Departure date: {{departure_date}}
Travelers: {{travelers}}
Budget range: {{budget_range}}
Special requests: {{special_requests}}
Submitted: {{submitted_at}}'
),
(
  'booking_received',
  'We received your booking request - {{company_name}}',
  'Hi {{customer_name}},

Your booking request has been received. Thank you for reaching out to {{company_name}} - our team will review your trip details and follow up with a personalized itinerary within 24 hours.

Reference: #{{reference}}
Tour: {{tour}}
Arrival: {{arrival_date}}
Travelers: {{travelers}}

This is a booking request, not a confirmed reservation - we will be in touch shortly to finalize the details.

{{company_name}}'
),
(
  'booking_confirmed',
  'Your booking is confirmed - {{company_name}}',
  'Hi {{customer_name}},

Great news - your booking (Reference #{{reference}}) for {{tour}} has been confirmed. We look forward to welcoming you.

If anything about your trip details needs to change, just reply to this email.

{{company_name}}'
),
(
  'booking_cancelled',
  'Your booking has been cancelled - {{company_name}}',
  'Hi {{customer_name}},

Your booking (Reference #{{reference}}) for {{tour}} has been cancelled. If this was not expected or you would like to rebook, please get in touch with us.

{{company_name}}'
),
(
  'booking_completed',
  'Thank you for traveling with us - {{company_name}}',
  'Hi {{customer_name}},

Thank you for choosing {{company_name}} for your trip ({{tour}}, Reference #{{reference}}). We hope it was unforgettable. We would love to hear about your experience whenever you have a moment.

{{company_name}}'
)
ON CONFLICT (key) DO NOTHING;
