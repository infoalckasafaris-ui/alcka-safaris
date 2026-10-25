// Re-serves the Supabase sitemap edge function's output with a forced,
// correct Content-Type header.
//
// Why this exists: proxying /sitemap.xml straight to the Supabase function
// via public/_redirects works and returns valid XML, but Supabase's edge
// gateway overrides the function's own `Content-Type: application/xml`
// header to `text/plain` on real GET requests (confirmed by comparing HEAD
// vs GET responses directly against the Supabase URL - the function code
// itself is correct). A Netlify `_headers` rule can't fix this either,
// since it doesn't apply to a `_redirects` proxy rewrite to an external
// origin. Fetching the XML here and re-wrapping it in a fresh Response,
// fully controlled by this function, sidesteps both issues.

const SOURCE_URL = 'https://fuddsuopzrsbmywniffl.supabase.co/functions/v1/sitemap';

export default async () => {
  const upstream = await fetch(SOURCE_URL);
  const body = await upstream.text();
  return new Response(body, {
    status: upstream.status,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
