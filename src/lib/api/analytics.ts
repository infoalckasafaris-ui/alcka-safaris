import { supabase } from '../supabase';

export type VisitorStats = {
  trackingSince: string | null;
  pageViews30d: number;
  visitors30d: number;
  pageViews7d: number;
  visitors7d: number;
  topPages: { path: string; views: number }[];
};

// Admin-only (RLS restricts SELECT on page_views to public.is_admin()) —
// see supabase/migrations/20261009010000_page_views_analytics.sql. Rows
// are aggregated here in JS rather than via a Postgres function, since the
// volume on a small business site doesn't warrant one; the 5000-row cap is
// a safety bound, not an expected ceiling.
const ROW_CAP = 5000;

export async function fetchVisitorStats(): Promise<VisitorStats> {
  const now = Date.now();
  const since30 = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
  const since7 = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: rows, error: rowsError }, { data: firstRow, error: firstError }] = await Promise.all([
    supabase
      .from('page_views')
      .select('path, session_id, created_at')
      .gte('created_at', since30)
      .order('created_at', { ascending: false })
      .limit(ROW_CAP),
    supabase
      .from('page_views')
      .select('created_at')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);
  if (rowsError) throw rowsError;
  if (firstError) throw firstError;

  const views = (rows ?? []) as { path: string; session_id: string; created_at: string }[];
  const views7 = views.filter((v) => v.created_at >= since7);

  const pathCounts = new Map<string, number>();
  for (const v of views) {
    pathCounts.set(v.path, (pathCounts.get(v.path) ?? 0) + 1);
  }
  const topPages = Array.from(pathCounts.entries())
    .map(([path, count]) => ({ path, views: count }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);

  return {
    trackingSince: (firstRow as { created_at: string } | null)?.created_at ?? null,
    pageViews30d: views.length,
    visitors30d: new Set(views.map((v) => v.session_id)).size,
    pageViews7d: views7.length,
    visitors7d: new Set(views7.map((v) => v.session_id)).size,
    topPages,
  };
}
