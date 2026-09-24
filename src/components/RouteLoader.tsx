import { Loader2 } from 'lucide-react';

// Suspense fallback for lazy-loaded route chunks (see App.tsx). Shown only
// during the brief gap while a route's JS chunk downloads.
export default function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-beige-50">
      <Loader2 className="h-8 w-8 animate-spin text-forest-700" />
    </div>
  );
}
