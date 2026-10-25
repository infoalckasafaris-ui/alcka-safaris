import { useState, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { TourCardGrid } from '@/components/TourCard';
import { useTours, useToursContent } from '@/lib/hooks';
import { images } from '@/data/images';
import { useMeta, useJsonLd } from '@/lib/seo';

export default function Tours() {
  const { tours, loading } = useTours();
  const content = useToursContent();
  const [filter, setFilter] = useState('All');
  useMeta({
    title: content.seo_title || 'Tour Packages',
    description:
      content.seo_description ||
      'Explore Rwanda safari and tour packages — gorilla trekking, Akagera game drives, Nyungwe canopy walks, Lake Kivu escapes, and multi-day highlights tours, fully customizable.',
    path: '/tours',
    image: content.loading ? undefined : (content.hero_image_url || images.savannaGiraffes),
  });
  useJsonLd('breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Tours', item: `${window.location.origin}/tours` },
    ],
  });

  const durations = useMemo(() => {
    const labels = Array.from(new Set(tours.map((t) => t.duration)));
    return ['All', ...labels];
  }, [tours]);

  const filtered = filter === 'All' ? tours : tours.filter((t) => t.duration === filter);

  return (
    <>
      <PageHero
        eyebrow={content.hero_eyebrow ?? ''}
        title={content.hero_title ?? ''}
        subtitle={content.hero_subtitle ?? ''}
        image={content.hero_image_url || images.savannaGiraffes}
        loading={content.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Reveal className="mb-10 flex flex-wrap items-center justify-center gap-3">
            {durations.map((d) => (
              <button
                key={d}
                onClick={() => setFilter(d)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                  filter === d
                    ? 'bg-forest-700 text-white shadow-md'
                    : 'bg-white text-charcoal-600 ring-1 ring-beige-300 hover:ring-gold-400'
                }`}
              >
                {d}
              </button>
            ))}
          </Reveal>

          {loading && filtered.length === 0 ? (
            <p className="text-center text-charcoal-400">Loading tours…</p>
          ) : filtered.length === 0 ? (
            <p className="rounded-2xl bg-white p-12 text-center text-charcoal-400 ring-1 ring-beige-200">No tours available right now — check back soon, or reach out and we'll help you plan a custom trip.</p>
          ) : (
            <TourCardGrid items={filtered} />
          )}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-2xl font-bold text-charcoal-900 md:text-3xl text-balance">
              Don't see exactly what you want?
            </h2>
            <p className="mt-3 text-charcoal-500">
              Every tour is a starting point. Tell us your vision and we will craft a bespoke itinerary just for you.
            </p>
            <a
              href="/booking"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400"
            >
              Customise Your Journey
              <ArrowRight className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
