import { Link } from 'react-router-dom';
import { ArrowRight, Star, Quote, MapPin, Compass, Route, Car, Clock, ShieldCheck, Leaf } from 'lucide-react';
import Reveal from '@/components/Reveal';
import HeroMedia from '@/components/HeroMedia';
import StatCounter from '@/components/StatCounter';
import SectionHeading from '@/components/SectionHeading';
import { TourCardGrid } from '@/components/TourCard';
import { images } from '@/data/images';
import heroElephantSunset from '@/assets/hero-elephant-sunset.jpg';
import { useTours, useTestimonials, useDestinations, useHomeContent, useHomeStats, useHomeFeatures } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';

const iconMap = {
  Compass,
  Route,
  Car,
  Clock,
  ShieldCheck,
  Leaf,
} as const;

function FeatureIcon({ name }: { name: string }) {
  const Icon = (iconMap as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return Icon ? <Icon className="h-6 w-6" /> : null;
}

export default function Home() {
  const { tours } = useTours();
  const featuredTours = tours.filter((t) => t.featured);
  const homeTours = featuredTours.length > 0 ? featuredTours : tours.slice(0, 3);
  const testimonials = useTestimonials();
  const { destinations } = useDestinations();
  const content = useHomeContent();
  const stats = useHomeStats();
  const features = useHomeFeatures();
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
      <section className="relative overflow-hidden bg-beige-50 pt-32 pb-16 lg:pt-40 lg:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <div className="mb-5 flex animate-fade-in items-center gap-3">
              <span className="h-px w-8 bg-gold-500" />
              <p className="text-xs font-semibold uppercase tracking-wide2 text-charcoal-500">
                {content.hero_eyebrow}
              </p>
            </div>
            <h1 className="animate-fade-up font-display text-4xl font-bold leading-[1.08] text-balance sm:text-5xl lg:text-6xl">
              <span className="text-forest-800">{content.hero_heading_line1}</span>{' '}
              <span className="block text-gradient-gold">{content.hero_heading_line2}</span>
            </h1>
            <p
              className="mt-6 max-w-md animate-fade-up text-base leading-relaxed text-charcoal-600 md:text-lg"
              style={{ animationDelay: '150ms' }}
            >
              {content.hero_description}
            </p>
            <div
              className="mt-9 flex animate-fade-up flex-col gap-4 sm:flex-row"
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
                className="flex items-center justify-center rounded-full border border-charcoal-300 px-8 py-4 text-base font-semibold text-charcoal-800 transition-all duration-300 hover:border-charcoal-400 hover:bg-beige-100"
              >
                {content.hero_secondary_button_text}
              </Link>
            </div>
          </div>

          <Reveal delay={150} className="relative">
            <div className="aspect-[6/5] overflow-hidden rounded-[2rem] sm:aspect-[4/3] lg:aspect-[5/4]">
              <HeroMedia
                videoUrl={content.hero_video_url}
                imageUrl={content.hero_image_url || heroElephantSunset}
                imageAlt={content.hero_image_alt || ''}
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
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

      {/* Intro / mission */}
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <Reveal>
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide2 text-gold-600">{content.mission_eyebrow}</p>
              <h2 className="font-display text-3xl font-bold leading-tight text-charcoal-900 md:text-4xl text-balance">
                {content.mission_heading}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-charcoal-600">
                {content.mission_description}
              </p>
              <Link
                to="/about"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-forest-700 transition-colors hover:text-forest-900"
              >
                {content.mission_link_text}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>

            <Reveal delay={150} className="relative">
              <div className="grid grid-cols-2 gap-4">
                <img
                  src={content.mission_image_1_url || images.kivuSunset}
                  alt={content.mission_image_1_alt || ''}
                  loading="lazy" decoding="async"
                  className="h-64 w-full rounded-2xl object-cover shadow-lg"
                />
                <img
                  src={content.mission_image_2_url || images.savannaGiraffes}
                  alt={content.mission_image_2_alt || ''}
                  loading="lazy" decoding="async"
                  className="mt-8 h-64 w-full rounded-2xl object-cover shadow-lg"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-white p-5 shadow-xl ring-1 ring-black/5 md:block">
                <p className="font-display text-3xl font-bold text-forest-700">{content.mission_badge_value}</p>
                <p className="text-xs uppercase tracking-wide text-charcoal-500">{content.mission_badge_label}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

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
          <Reveal className="mt-12 text-center">
            <Link
              to="/why-choose-us"
              className="inline-flex items-center gap-2 rounded-full border border-forest-700 px-7 py-3 text-sm font-semibold text-forest-700 transition-all duration-300 hover:bg-forest-700 hover:text-white"
            >
              {content.features_cta_text}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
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

      {/* Testimonials */}
      {testimonials.length > 0 && (
      <section className="relative overflow-hidden bg-forest-900 py-24 text-white">
        <img
          src={content.testimonials_bg_image_url || images.canopyBridge}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-10"
        />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.testimonials_eyebrow ?? undefined}
            title={content.testimonials_title ?? ''}
            description={content.testimonials_description ?? undefined}
            light
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 90}>
                <figure className="flex h-full flex-col rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur-sm transition-colors duration-300 hover:bg-white/10">
                  <Quote className="h-8 w-8 text-gold-400" />
                  <div className="mt-3 flex gap-0.5 text-gold-400">
                    {Array.from({ length: t.rating }).map((_, s) => (
                      <Star key={s} className="h-4 w-4 fill-gold-400" />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-white/85">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-5 border-t border-white/10 pt-4">
                    <p className="font-display text-base font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-gold-300">{t.country}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Final CTA */}
      <section className="relative overflow-hidden">
        <img
          src={content.cta_bg_image_url || images.heroLandscape}
          alt="Rwanda's thousand hills landscape"
          className="absolute inset-0 h-full w-full object-cover"
        />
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
