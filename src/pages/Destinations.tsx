import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { useDestinations, usePageHero } from '@/lib/hooks';
import { images } from '@/data/images';
import { useMeta, useJsonLd } from '@/lib/seo';

export default function Destinations() {
  const { destinations, loading, error } = useDestinations();
  const hero = usePageHero('destinations');
  useMeta({
    title: 'Destinations',
    description:
      'From Volcanoes National Park and Akagera to Nyungwe Forest and Lake Kivu — explore the places that make Rwanda, the Land of a Thousand Hills, unforgettable.',
    path: '/destinations',
    image: images.rainforestAerial,
  });
  useJsonLd('breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${window.location.origin}/destinations` },
    ],
  });
  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title ?? ''}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.rainforestAerial}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {loading ? (
            <p className="text-center text-charcoal-400">Loading destinations…</p>
          ) : error ? (
            <p className="rounded-2xl bg-red-50 p-12 text-center text-red-700 ring-1 ring-red-200">
              Something went wrong loading destinations. Please try again shortly.
            </p>
          ) : destinations.length === 0 ? (
            <p className="rounded-2xl bg-white p-12 text-center text-charcoal-400 ring-1 ring-beige-200">No destinations published yet.</p>
          ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest, i) => (
              <Reveal key={dest.slug} delay={i * 70}>
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="group relative block h-80 overflow-hidden rounded-3xl"
                >
                  <img
                    src={dest.hero}
                    alt={`${dest.name}`}
                    loading="lazy" decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-gold-300">
                      <MapPin className="h-3.5 w-3.5" /> {dest.region}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-white">{dest.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75 line-clamp-2">{dest.short}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300">
                      Explore <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          )}
        </div>
      </section>
    </>
  );
}
