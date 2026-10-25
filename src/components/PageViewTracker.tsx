import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { logPageView } from '@/lib/analytics';

// Logs one first-party pageview per route change — mirrors ScrollToTop's
// pattern of a location-watching, render-nothing component mounted once
// inside the router.
export default function PageViewTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    logPageView(pathname);
  }, [pathname]);
  return null;
}
