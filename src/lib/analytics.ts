import { supabase } from './supabase';

// First-party, privacy-conscious pageview logging — see
// supabase/migrations/20261009010000_page_views_analytics.sql for the full
// rationale and the page_views table/RLS it writes into.
//
// sessionId is a random id kept only in sessionStorage (cleared when the
// tab closes), used purely to approximate "unique visitors" per reporting
// period. It is never combined with a name, email, cookie, or any other
// identifying data, and nothing here reads IP address or user agent.

const SESSION_KEY = 'alcka_analytics_session';

function getSessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    // sessionStorage unavailable (private browsing, blocked storage, etc.)
    // — fall back to a one-off id so logging still works, just without
    // session continuity across pageviews in that tab.
    return crypto.randomUUID();
  }
}

export function logPageView(path: string): void {
  // Never let analytics logging throw into caller code or block
  // navigation — this is best-effort, non-blocking, and silent on failure.
  try {
    const referrerHost = document.referrer ? new URL(document.referrer).hostname : null;
    // supabase-js query builders are lazy "thenables" — the underlying
    // fetch only actually fires once something calls .then()/await on the
    // builder. A bare `void supabase.from(...).insert(...)` with no
    // .then()/await never sends the request at all (confirmed live: zero
    // rows logged in production despite real traffic). The explicit
    // .then() below is what triggers the real network call.
    supabase
      .from('page_views')
      .insert({
        path: path.slice(0, 300),
        session_id: getSessionId(),
        referrer_host: referrerHost,
      })
      .then(
        () => {},
        () => {} // network/RLS failure — still must never affect the visitor
      );
  } catch {
    // Ignore — a dropped pageview log must never affect the visitor.
  }
}
