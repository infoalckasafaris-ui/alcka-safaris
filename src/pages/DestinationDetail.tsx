import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin, Calendar, Lightbulb, CloudSun, Star } from 'lucide-react';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import ShareButtons from '@/components/ShareButtons';
import { useDestination, useDestinations } from '@/lib/hooks';
import { useMeta, useJsonLd, SITE_NAME } from '@/lib/seo';

export default function DestinationDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { destination: dest, featuredTour: featured, loading, error } = useDestination(slug);
  const { destinations: allDestinations } = useDestinations();

  useMeta({
    title: dest?.seoTitle || dest?.name || 'Destination',
    description: dest?.seoDescription || dest?.short || `Explore Rwanda with ${SITE_NAME}.`,
    path: `/destinations/${slug ?? ''}`,
    image: dest?.hero,
  });
  useJsonLd(
    'destination',
    dest
      ? {
          '@context': 'https://schema.org',
          '@type': 'TouristAttraction',
          name: dest.name,
          description: dest.short,
          image: dest.hero,
          address: { '@type': 'PostalAddress', addressRegion: dest.region, addressCountry: 'RW' },
        }
      : null
  );
  useJsonLd(
    'breadcrumb',
    dest
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Destinations', item: `${window.location.origin}/destinations` },
            { '@type': 'ListItem', position: 3, name: dest.name, item: `${window.location.origin}/destinations/${dest.slug}` },
          ],
        }
      : null
  );

  if (!slug) return <Navigate to="/destinations" replace />;

  if (loading && !dest) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-beige-50">
        <p className="text-charcoal-400">Loading destination…</p>
      </div>
    );
  }

  if (error && !dest) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-beige-50 px-5 text-center">
        <p className="text-red-700">Something went wrong loading this destination. Please try again shortly.</p>
      </div>
    );
  }

  // Loading finished, no error, and still no match — a bad slug or a
  // destination the admin deactivated. Go to the list rather than an
  // infinite loading state.
  if (!dest) return <Navigate to="/destinations" replace />;

  const others = allDestinations.filter((d) => d.slug !== dest.slug).slice(0, 3);
  const shareUrl = `${window.location.origin}/destinations/${dest.slug}`;
  const shareText = `Discover ${dest.name}, Rwanda, with ${SITE_NAME}`;

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[58vh] items-end overflow-hidden">
        <div className="absolute inset-0">
          <img src={dest.hero} alt={`${dest.name}`} className="h-full w-full object-cover animate-zoom-slow" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/50 to-forest-950/30" />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 lg:px-8">
          <Link to="/destinations" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-gold-300">
            <ArrowLeft className="h-4 w-4" /> All Destinations
          </Link>
          <p className="flex items-center gap-1.5 text-sm font-medium text-gold-300">
            <MapPin className="h-4 w-4" /> {dest.region}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-white md:text-5xl text-balance">{dest.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">{dest.short}</p>
          <div className="mt-6">
            <ShareButtons url={shareUrl} title={dest.name} text={shareText} light />
          </div>
        </div>
      </section>

      {/* History */}
      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <Reveal>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide2 text-gold-600">History</p>
            <h2 className="font-display text-2xl font-bold text-charcoal-900 md:text-3xl">A place with a story</h2>
            <p className="mt-5 text-base leading-relaxed text-charcoal-600">{dest.history}</p>
          </Reveal>
        </div>
      </section>

      {/* Attractions */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <SectionHeading eyebrow="Top Attractions" title="What to see and do" />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {dest.attractions.map((a, i) => (
              <Reveal key={a.title} delay={i * 70}>
                <div className="flex h-full gap-4 rounded-3xl bg-beige-50 p-6 ring-1 ring-beige-200 transition-transform duration-300 hover:-translate-y-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-700 text-gold-300">
                    <Star className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-charcoal-900">{a.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal-500">{a.detail}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow="Gallery" title={`Scenes from ${dest.name}`} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {dest.gallery.map((src, i) => (
              <Reveal key={src} delay={i * 60} className={i === 0 ? 'sm:col-span-2 lg:row-span-2' : ''}>
                <img
                  src={src}
                  alt={`${dest.name} gallery image ${i + 1}`}
                  loading="lazy" decoding="async"
                  className={`w-full rounded-2xl object-cover transition-transform duration-500 hover:scale-105 ${
                    i === 0 ? 'h-64 lg:h-full' : 'h-48'
                  }`}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Best time + tips */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-5 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2">
            <Reveal>
              <div className="flex items-center gap-3">
                <Calendar className="h-6 w-6 text-gold-500" />
                <h2 className="font-display text-xl font-bold text-charcoal-900">Best Time to Visit</h2>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-charcoal-600">{dest.bestTime}</p>

              <h3 className="mt-8 flex items-center gap-2 font-display text-lg font-bold text-charcoal-900">
                <CloudSun className="h-5 w-5 text-gold-500" /> Weather Overview
              </h3>
              <div className="mt-4 space-y-3">
                {dest.weather.map((w) => (
                  <div key={w.season} className="rounded-2xl bg-beige-50 p-4 ring-1 ring-beige-200">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-charcoal-800">{w.season}</span>
                      <span className="text-sm font-medium text-forest-700">{w.temp}</span>
                    </div>
                    <p className="mt-1 text-xs text-charcoal-500">{w.months} · {w.detail}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="flex items-center gap-3">
                <Lightbulb className="h-6 w-6 text-gold-500" />
                <h2 className="font-display text-xl font-bold text-charcoal-900">Travel Tips</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {dest.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5 rounded-2xl bg-beige-50 p-4 text-sm text-charcoal-600 ring-1 ring-beige-200">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                    {tip}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Featured tour */}
      {featured && (
        <section className="bg-forest-900 py-20 text-white">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <Reveal>
                <p className="text-sm font-semibold uppercase tracking-wide2 text-gold-300">Featured Tour</p>
                <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-balance">{featured.title}</h2>
                <p className="mt-4 text-white/75">{featured.tagline}</p>
                <div className="mt-6 flex items-center gap-6">
                  <div>
                    <p className="text-xs uppercase text-white/50">Duration</p>
                    <p className="font-display text-lg font-bold text-gold-300">{featured.duration_label}</p>
                  </div>
                </div>
                <Link
                  to={`/tours/${featured.slug}`}
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400"
                >
                  View this tour <ArrowRight className="h-4 w-4" />
                </Link>
              </Reveal>
              <Reveal delay={150}>
                {featured.images[0]?.image_url && (
                  <img src={featured.images[0].image_url} alt={featured.title} loading="lazy" decoding="async" className="rounded-3xl object-cover shadow-2xl" />
                )}
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* Plan a visit + share */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <h2 className="font-display text-2xl font-bold text-charcoal-900 text-balance md:text-3xl">Plan your visit to {dest.name}</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/tours"
              className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-forest-800"
            >
              See Tour Packages <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full border border-forest-700 px-7 py-3.5 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-700 hover:text-white"
            >
              Book Now
            </Link>
          </div>
          <div className="mt-8 flex justify-center">
            <ShareButtons url={shareUrl} title={dest.name} text={shareText} />
          </div>
        </div>
      </section>

      {/* Other destinations */}
      {others.length > 0 && (
        <section className="bg-beige-50 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="Keep Exploring" title="Other destinations" />
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {others.map((d, i) => (
                <Reveal key={d.slug} delay={i * 70}>
                  <Link to={`/destinations/${d.slug}`} className="group relative block h-64 overflow-hidden rounded-3xl">
                    <img src={d.hero} alt={`${d.name}`} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 to-transparent" />
                    <div className="absolute bottom-0 p-5">
                      <h3 className="font-display text-xl font-bold text-white">{d.name}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
