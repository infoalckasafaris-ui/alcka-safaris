import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Compass, Route, Car, Clock, ShieldCheck, Leaf, Star } from 'lucide-react';
import Reveal from '@/components/Reveal';
import HeroMedia from '@/components/HeroMedia';
import StatCounter from '@/components/StatCounter';
import SectionHeading from '@/components/SectionHeading';
import { TourCardGrid } from '@/components/TourCard';
import { images } from '@/data/images';
import heroElephantSunset from '@/assets/hero-elephant-sunset.jpg';
import { useTours, useDestinations, useHomeContent, useHomeStats, useHomeFeatures, useAboutContent, useSettings, useServices } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';
import { Plane, Building2, Briefcase, CalendarCheck, Bike } from 'lucide-react';

const iconMap = {
  Compass,
  Route,
  Car,
  Clock,
  ShieldCheck,
  Leaf,
  Plane,
  Building2,
  Briefcase,
  CalendarCheck,
  Bike,
} as const;

function FeatureIcon({ name }: { name: string }) {
  const Icon = (iconMap as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return Icon ? <Icon className="h-6 w-6" /> : null;
}

export default function Home() {
  const { tours } = useTours();
  const featuredTours = tours.filter((t) => t.featured);
  const homeTours = featuredTours.length > 0 ? featuredTours : tours.slice(0, 3);
  const { destinations } = useDestinations();
  const content = useHomeContent();
  const stats = useHomeStats();
  const features = useHomeFeatures();
  // Mission & Vision still lives in about_content (edited under Admin ->
  // About Page) even though the section now renders here on Home.
  const aboutContent = useAboutContent();
  const settings = useSettings();
  const services = useServices();
  useMeta({
    title: SITE_NAME,
    description:
      `${SITE_NAME} crafts luxury journeys through Rwanda — gorilla trekking, wildlife safaris, cultural tours, and Lake Kivu escapes. Discover the Land of a Thousand Hills.`,
    path: '/',
    image: images.heroGorilla,
  });
  return (
    <>
      {/* Hero */}
      <section className="relative flex h-screen min-h-[600px] items-center overflow-hidden">
        <HeroMedia
          videoUrl={content.hero_video_url}
          imageUrl={content.hero_image_url || heroElephantSunset}
          imageAlt={content.hero_image_alt || ''}
          className="absolute inset-0 h-full w-full object-cover"
          loading={content.loading}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/60 via-forest-950/40 to-forest-950/85" />

        <div className="relative mx-auto w-full max-w-4xl px-5 text-center lg:px-8">
          <div className="mb-5 flex animate-fade-in items-center justify-center gap-3">
            <span className="h-px w-8 bg-gold-500" />
            <p className="text-xs font-semibold uppercase tracking-wide2 text-gold-300">
              {content.hero_eyebrow}
            </p>
            <span className="h-px w-8 bg-gold-500" />
          </div>
          <h1 className="mx-auto animate-fade-up font-display text-4xl font-bold leading-[1.08] text-balance text-white sm:text-5xl lg:text-6xl">
            {content.hero_heading_line1}{' '}
            <span className="block text-gradient-gold">{content.hero_heading_line2}</span>
          </h1>
          <p
            className="mx-auto mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-white/85 md:text-lg"
            style={{ animationDelay: '150ms' }}
          >
            {content.hero_description}
          </p>
          <div
            className="mt-9 flex animate-fade-up flex-col items-center justify-center gap-4 sm:flex-row"
            style={{ animationDelay: '300ms' }}
          >
            <Link
              to={content.hero_primary_button_link || '/tours'}
              className="group flex items-center justify-center gap-2 rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 hover:shadow-xl hover:shadow-gold-500/30"
            >
              {content.hero_primary_button_text}
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              to={content.hero_secondary_button_link || '/about'}
              className="flex items-center justify-center rounded-full border border-white/40 px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:bg-white/10"
            >
              {content.hero_secondary_button_text}
            </Link>
          </div>
        </div>
      </section>

      {/* Trust / review links */}
      {(settings?.google_reviews_url || settings?.tripadvisor_url) && (
        <section className="bg-beige-50 py-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-5 sm:gap-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-wide2 text-charcoal-500">Top Rated On:</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {settings.tripadvisor_url && (
                <a
                  href={settings.tripadvisor_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-700 shadow-sm ring-1 ring-beige-200 transition-colors hover:ring-gold-400"
                >
                  <Star className="h-4 w-4 fill-gold-400 text-gold-400" /> Tripadvisor
                </a>
              )}
              {settings.google_reviews_url && (
                <a
                  href={settings.google_reviews_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-700 shadow-sm ring-1 ring-beige-200 transition-colors hover:ring-gold-400"
                >
                  <Star className="h-4 w-4 fill-gold-400 text-gold-400" /> Google Reviews
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Mission & Vision */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-7 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl bg-forest-900 p-9 text-white">
                <p className="text-sm font-semibold uppercase tracking-wide2 text-gold-300">{aboutContent.mission_eyebrow}</p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-snug">
                  {aboutContent.mission_heading}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-white/75">
                  {aboutContent.mission_description}
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="h-full rounded-3xl border border-gold-300 bg-gold-50 p-9">
                <p className="text-sm font-semibold uppercase tracking-wide2 text-gold-700">{aboutContent.vision_eyebrow}</p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-charcoal-900">
                  {aboutContent.vision_heading}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-charcoal-600">
                  {aboutContent.vision_description}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 -mt-20 bg-forest-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <Reveal key={stat.id} delay={i * 100} className="text-center">
                <div className="font-display text-4xl font-bold text-gold-300 md:text-5xl">
                  <StatCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-2 text-sm uppercase tracking-wide text-white/70">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      {services.length > 0 && (
        <section className="bg-beige-50 py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="What We Offer" title="Our Services" />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, i) => (
                <Reveal key={service.id} delay={i * 70}>
                  <div className="h-full rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1.5">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300">
                      <FeatureIcon name={service.icon} />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-charcoal-900">{service.title}</h3>
                    {service.description && <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{service.description}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.features_eyebrow ?? undefined}
            title={content.features_title ?? ''}
            description={content.features_description ?? undefined}
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <Reveal key={feature.id} delay={i * 80}>
                <div className="group h-full rounded-3xl border border-beige-200 bg-beige-50 p-7 transition-all duration-400 hover:-translate-y-1.5 hover:border-gold-300 hover:bg-white hover:shadow-xl hover:shadow-black/5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300 transition-colors duration-400 group-hover:bg-gold-500 group-hover:text-forest-950">
                    <FeatureIcon name={feature.icon} />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-charcoal-900">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{feature.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Tours preview */}
      <section className="bg-forest-950 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.tours_eyebrow ?? undefined}
            title={content.tours_title ?? ''}
            description={content.tours_description ?? undefined}
            light
          />
          <div className="mt-14">
            <TourCardGrid items={homeTours} />
          </div>
          <Reveal className="mt-12 text-center">
            <Link
              to="/tours"
              className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 hover:shadow-xl hover:shadow-gold-500/30"
            >
              {content.tours_cta_text}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Destinations teaser */}
      {destinations.length > 0 && (
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.destinations_eyebrow ?? undefined}
            title={content.destinations_title ?? ''}
            description={content.destinations_description ?? undefined}
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.slice(0, 6).map((dest, i) => (
              <Reveal key={dest.slug} delay={i * 70}>
                <Link
                  to={`/destinations/${dest.slug}`}
                  className="group relative block h-72 overflow-hidden rounded-3xl"
                >
                  <img
                    src={dest.hero}
                    alt={`${dest.name}`}
                    loading="lazy" decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-gold-300">
                      <MapPin className="h-3.5 w-3.5" /> {dest.region}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-white">{dest.name}</h3>
                  </div>
                  <span className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-forest-950">
        {!content.loading && (
          <img
            src={content.cta_bg_image_url || images.heroLandscape}
            alt="Rwanda's thousand hills landscape"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-forest-950/80" />
        <div className="relative mx-auto max-w-3xl px-5 py-24 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-bold leading-tight text-white md:text-5xl text-balance">
              {content.cta_heading}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">
              {content.cta_description}
            </p>
            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                to={content.cta_primary_button_link || '/booking'}
                className="rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 hover:shadow-xl hover:shadow-gold-500/30"
              >
                {content.cta_primary_button_text}
              </Link>
              <Link
                to={content.cta_secondary_button_link || '/contact'}
                className="rounded-full border border-white/40 px-8 py-4 text-base font-semibold text-white transition-all duration-300 hover:bg-white/10"
              >
                {content.cta_secondary_button_text}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
