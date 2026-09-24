/*
# Let admins read draft (unpublished) blog posts

## Problem
`blog_posts` has exactly one SELECT policy: `public_read_published_posts`,
scoped `USING (is_published = true)`. RLS applies this to every non-service
role, including a logged-in admin using the regular authenticated client -
there was no separate "admins can read everything" policy like the ones
that already exist for `bookings`/`customers` (`admin_read_bookings`,
`admins_read_customers`). Net effect: `fetchAllPostsAdmin()` (used by
Admin -> Blog's post list) silently only ever returned published posts -
an admin creating a draft could not see it in the list to finish editing
or publish it later.

## Fix
Add an admin-scoped SELECT policy, following the same `public.is_admin()`
pattern used everywhere else in this schema. Postgres OR's multiple
permissive policies together, so this only adds visibility for admins and
does not change what the public can read (still published-only, via the
existing policy left untouched).
*/

CREATE POLICY "admin_read_all_posts" ON blog_posts FOR SELECT
  TO authenticated
  USING (public.is_admin());
