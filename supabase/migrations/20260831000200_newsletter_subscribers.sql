/*
# Newsletter subscribers

## Problem
The footer newsletter form (src/components/Footer.tsx) collected an email
address and showed a "Thank you for subscribing!" message, but never
persisted anything anywhere — visitors were told they'd subscribed when
nothing happened. This either implements it for real (this migration + the
matching frontend wiring) or the UI should be removed; leaving it fake was
misleading.

## Scope
This only captures the email address, following the same pattern as
`messages`/`bookings` (public insert, admin-only read). There is no email
sending/ESP integration in this project (no Mailchimp/SendGrid credentials
exist anywhere in the codebase) — actually delivering a newsletter is a
separate, future integration. This just makes signup collection real instead
of fake.
*/

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_newsletter" ON newsletter_subscribers;
CREATE POLICY "anon_insert_newsletter" ON newsletter_subscribers FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "admin_read_newsletter" ON newsletter_subscribers;
CREATE POLICY "admin_read_newsletter" ON newsletter_subscribers FOR SELECT
  TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin_delete_newsletter" ON newsletter_subscribers;
CREATE POLICY "admin_delete_newsletter" ON newsletter_subscribers FOR DELETE
  TO authenticated USING (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_newsletter_created ON newsletter_subscribers(created_at);
