import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useMeta } from '@/lib/seo';

export default function NotFound() {
  useMeta({
    title: 'Page Not Found',
    description: 'The page you are looking for could not be found.',
    path: typeof window !== 'undefined' ? window.location.pathname : '/404',
    noindex: true,
  });
  return (
    <section className="flex min-h-screen items-center justify-center bg-forest-950 px-5 text-center">
      <div>
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold-500 text-forest-950">
          <Compass className="h-8 w-8" />
        </span>
        <h1 className="mt-8 font-display text-6xl font-bold text-white">404</h1>
        <p className="mt-3 text-lg text-white/70">This page seems to have wandered off the trail.</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
