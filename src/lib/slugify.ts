// Shared by every admin editor that derives a URL slug from a title/name
// (tours, blog posts, destinations) — was previously copy-pasted identically
// into each one.
export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
