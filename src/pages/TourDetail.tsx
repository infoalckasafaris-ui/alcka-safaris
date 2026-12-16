import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Check, X, Clock, Users, Gauge, Sparkles, MessageCircle, Mail, Expand, Languages, MapPinned, CalendarX, Moon, Backpack, Sun, UsersRound } from 'lucide-react';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { TourCardGrid, TourPriceTag } from '@/components/TourCard';
import ShareButtons from '@/components/ShareButtons';
import { formatUsd } from '@/lib/price';
import ImageLightbox from '@/components/ImageLightbox';
import { useTour, useTours, useSettings } from '@/lib/hooks';
import { useMeta, useJsonLd, SITE_NAME } from '@/lib/seo';
import { buildWhatsAppLink } from '@/lib/whatsapp';

export default function TourDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { tour, loading } = useTour(slug);
  const { tours } = useTours();
  const settings = useSettings();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useMeta({
    title: tour?.seoTitle || tour?.title || 'Tour',
    description: tour?.seoDescription || tour?.tagline || `${tour?.duration ?? ''} Rwanda tour with ${SITE_NAME}.`,
    path: `/tours/${slug ?? ''}`,
    image: tour?.image,
  });
  useJsonLd(
    'tour',
    tour
      ? {
          '@context': 'https://schema.org',
          '@type': 'TouristTrip',
          name: tour.title,
          description: tour.tagline || tour.description,
          image: tour.image,
          touristType: tour.bestFor || undefined,
          provider: { '@type': 'TravelAgency', name: SITE_NAME },
          ...(tour.price
            ? {
                offers: {
                  '@type': 'Offer',
                  price: tour.price.current,
                  priceCurrency: 'USD',
                  url: `${window.location.origin}/tours/${tour.slug}`,
                  availability: 'https://schema.org/InStock',
                },
              }
            : {}),
          ...(tour.itinerary.length > 0
            ? {
                itinerary: {
                  '@type': 'ItemList',
                  itemListElement: tour.itinerary.map((d, i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    name: `${d.day}: ${d.title}`,
                  })),
                },
              }
            : {}),
        }
      : null
  );
  useJsonLd(
    'breadcrumb',
    tour
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Tours', item: `${window.location.origin}/tours` },
            { '@type': 'ListItem', position: 3, name: tour.title, item: `${window.location.origin}/tours/${tour.slug}` },
          ],
        }
      : null
  );

  if (!slug) return <Navigate to="/tours" replace />;
  if (loading && !tour) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-beige-50">
        <p className="text-charcoal-400">Loading tour…</p>
      </div>
    );
  }
  // Loading finished and no match came back (bad slug, or the tour was
  // removed) — go to the tours list instead of an infinite loading state.
  if (!tour) return <Navigate to="/tours" replace />;

  const others = tours.filter((t) => t.slug !== tour.slug).slice(0, 3);
  const priceText = tour.price ? ` (${formatUsd(tour.price.current)})` : '';
  const whatsappHref = buildWhatsAppLink(
    settings?.whatsapp,
    `Hello Alcka Safaris & Tours, I would like to book the ${tour.title}${priceText}. Please share the available dates.`
  );
  const shareUrl = `${window.location.origin}/tours/${tour.slug}`;
  const shareText = `${tour.title} — ${tour.duration}${tour.price ? `, ${formatUsd(tour.price.current)}` : ''} with ${SITE_NAME}`;
  const emailHref = settings?.email
    ? `mailto:${settings.email}?subject=${encodeURIComponent(`Booking Request — ${tour.title}`)}`
    : null;

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[60vh] items-end overflow-hidden">
        <div className="absolute inset-0">
          {tour.gallery.length > 0 ? (
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={`View ${tour.title} photo full size`}
              className="group block h-full w-full cursor-zoom-in"
            >
              <img src={tour.image} alt={`${tour.title}`} className="h-full w-full object-cover animate-zoom-slow" />
              <span className="absolute right-5 top-28 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 lg:top-32">
                <Expand className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
              </span>
            </button>
          ) : (
            <img src={tour.image} alt={`${tour.title}`} className="h-full w-full object-cover animate-zoom-slow" />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/50 to-forest-950/30" />
        </div>
        <div className="pointer-events-none relative mx-auto w-full max-w-7xl px-5 pb-14 pt-32 lg:px-8">
          <Link to="/tours" className="pointer-events-auto mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-gold-300">
            <ArrowLeft className="h-4 w-4" /> All Tours
          </Link>
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full bg-gold-500 px-4 py-1.5 text-sm font-semibold text-forest-950">{tour.duration}</span>
            <span className="rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">{tour.difficulty}</span>
            {tour.price?.onSale && (
              <span className="rounded-full bg-gold-600 px-4 py-1.5 text-sm font-bold text-white">Sale!</span>
            )}
          </div>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-tight text-white md:text-5xl text-balance">
            {tour.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">{tour.tagline}</p>
          {tour.price && (
            <div className="mt-5">
              <TourPriceTag price={tour.price} size="lg" light />
            </div>
          )}
        </div>
      </section>

      {/* Overview + quick facts */}
      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Reveal>
                <h2 className="font-display text-2xl font-bold text-charcoal-900">Tour Overview</h2>
                <p className="mt-4 text-base leading-relaxed text-charcoal-600">{tour.description}</p>

                <h3 className="mt-9 font-display text-xl font-bold text-charcoal-900">Highlights</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {tour.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-charcoal-600">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                      {h}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            {/* Booking card */}
            <Reveal delay={150}>
              <div className="sticky top-24 rounded-3xl bg-white p-7 shadow-xl ring-1 ring-black/5">
                {tour.price ? (
                  <>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Price</p>
                      {tour.price.onSale && (
                        <span className="rounded-full bg-gold-600 px-2.5 py-0.5 text-xs font-bold text-white">Sale!</span>
                      )}
                    </div>
                    <div className="mt-1">
                      <TourPriceTag price={tour.price} size="lg" />
                    </div>
                    <p className="mt-1 text-xs text-charcoal-400">Per person. May vary with group size and season.</p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-2xl font-bold text-charcoal-900">Plan Your Trip</p>
                    <p className="mt-1 text-sm text-charcoal-500">Price on request. Contact us for a personalized quote.</p>
                  </>
                )}

                <div className="mt-6 space-y-3 border-t border-beige-200 pt-6">
                  <div className="flex items-center gap-3 text-sm text-charcoal-600">
                    <Clock className="h-4 w-4 text-gold-500" /> {tour.duration}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-charcoal-600">
                    <Gauge className="h-4 w-4 text-gold-500" /> {tour.difficulty} difficulty
                  </div>
                  <div className="flex items-center gap-3 text-sm text-charcoal-600">
                    <Users className="h-4 w-4 text-gold-500" /> {tour.bestFor}
                  </div>
                  {tour.maxTravelers ? (
                    <div className="flex items-center gap-3 text-sm text-charcoal-600">
                      <UsersRound className="h-4 w-4 text-gold-500" /> Up to {tour.maxTravelers} travelers
                    </div>
                  ) : null}
                  {tour.languages && (
                    <div className="flex items-center gap-3 text-sm text-charcoal-600">
                      <Languages className="h-4 w-4 text-gold-500" /> {tour.languages}
                    </div>
                  )}
                  {tour.pickupInfo && (
                    <div className="flex items-start gap-3 text-sm text-charcoal-600">
                      <MapPinned className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" /> {tour.pickupInfo}
                    </div>
                  )}
                  {tour.cancellationInfo && (
                    <div className="flex items-start gap-3 text-sm text-charcoal-600">
                      <CalendarX className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" /> {tour.cancellationInfo}
                    </div>
                  )}
                </div>

                <div className="mt-7 space-y-3">
                  <Link
                    to={`/booking?tour=${tour.slug}`}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-forest-700 py-3.5 text-base font-bold uppercase tracking-wide text-white transition-colors duration-300 hover:bg-forest-800"
                  >
                    Book Now
                  </Link>
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 py-3.5 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400"
                    >
                      <MessageCircle className="h-5 w-5" /> Book via WhatsApp
                    </a>
                  )}
                  {emailHref && (
                    <a
                      href={emailHref}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-forest-700 py-3 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-700 hover:text-white"
                    >
                      <Mail className="h-4 w-4" /> Book by Email
                    </a>
                  )}
                </div>
                <div className="mt-6 border-t border-beige-200 pt-5">
                  <ShareButtons url={shareUrl} title={tour.title} text={shareText} />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Includes */}
      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <SectionHeading eyebrow="What's Included" title="Everything taken care of" align="left" />
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {tour.includes.map((item) => (
              <Reveal key={item}>
                <div className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-beige-200">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-700 text-white">
                    <Check className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-medium text-charcoal-700">{item}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Itinerary */}
      {tour.itinerary.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-4xl px-5 lg:px-8">
            <SectionHeading eyebrow="Day By Day" title="Itinerary" align="left" />
            <div className="mt-8 space-y-5">
              {tour.itinerary.map((day) => (
                <Reveal key={day.id}>
                  <div className="rounded-2xl bg-beige-50 p-6 ring-1 ring-beige-200">
                    <h3 className="font-display text-lg font-bold uppercase text-charcoal-900">
                      <span className="text-gold-600">{day.day}:</span> {day.title}
                    </h3>
                    {day.subtitle && <p className="mt-1.5 font-semibold text-forest-700">{day.subtitle}</p>}
                    <div className="mt-3 space-y-3 text-sm leading-relaxed text-charcoal-600">
                      {day.detail.split(/\n{2,}/).filter((p) => p.trim()).map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
                    </div>
                    {day.highlights.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-bold text-charcoal-900">Highlights:</p>
                        <ul className="mt-2 space-y-1.5">
                          {day.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2 text-sm text-charcoal-600">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                              {h}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {day.overnight && (
                      <p className="mt-4 flex items-start gap-2 border-t border-beige-200 pt-3 text-sm text-charcoal-700">
                        <Moon className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                        <span><span className="font-bold">Overnight:</span> {day.overnight}</span>
                      </p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Excludes */}
      {tour.excludes.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-4xl px-5 lg:px-8">
            <SectionHeading eyebrow="Not Included" title="What to budget for separately" align="left" />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {tour.excludes.map((item) => (
                <Reveal key={item}>
                  <div className="flex items-center gap-3 rounded-2xl bg-beige-50 p-4 ring-1 ring-beige-200">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-charcoal-200 text-charcoal-600">
                      <X className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium text-charcoal-700">{item}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* What to pack / Best time */}
      {(tour.whatToPack.length > 0 || tour.bestTime) && (
        <section className="bg-beige-50 py-20">
          <div className="mx-auto grid max-w-4xl gap-10 px-5 md:grid-cols-2 lg:px-8">
            {tour.whatToPack.length > 0 && (
              <Reveal>
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal-900">
                  <Backpack className="h-6 w-6 text-gold-500" /> What to pack
                </h2>
                <ul className="mt-5 space-y-2.5">
                  {tour.whatToPack.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {tour.bestTime && (
              <Reveal>
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-charcoal-900">
                  <Sun className="h-6 w-6 text-gold-500" /> Best time to visit
                </h2>
                <div className="mt-5 space-y-3 text-sm leading-relaxed text-charcoal-700">
                  {tour.bestTime.split(/\n{2,}/).filter((p) => p.trim()).map((para, i) => <p key={i}>{para}</p>)}
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Not suitable for */}
      {tour.notSuitableFor.length > 0 && (
        <section className="bg-amber-50 py-16">
          <div className="mx-auto max-w-4xl px-5 lg:px-8">
            <SectionHeading eyebrow="Please Note" title="Not suitable for" align="left" />
            <ul className="mt-6 space-y-2.5">
              {tour.notSuitableFor.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Gallery */}
      {tour.gallery.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="Gallery" title="A glimpse of what awaits" />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {tour.gallery.map((src, i) => (
                <Reveal key={src + i} delay={i * 60} className={i === 0 ? 'sm:col-span-2 lg:row-span-2' : ''}>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(i)}
                    aria-label={`View ${tour.title} gallery image ${i + 1} full size`}
                    className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl"
                  >
                    <img
                      src={src}
                      alt={`${tour.title} gallery image ${i + 1}`}
                      loading="lazy" decoding="async"
                      className={`w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105 ${
                        i === 0 ? 'h-64 lg:h-full' : 'h-48'
                      }`}
                    />
                    <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-forest-950/50 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Book this adventure */}
      <section className="bg-forest-950 py-16">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <h2 className="font-display text-3xl font-bold text-white text-balance">Book this adventure</h2>
          {tour.price && (
            <div className="mt-3 flex justify-center">
              <TourPriceTag price={tour.price} size="lg" light />
            </div>
          )}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to={`/booking?tour=${tour.slug}`}
              className="rounded-full bg-gold-500 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-forest-950 transition-colors hover:bg-gold-400"
            >
              Book Now
            </Link>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
              </a>
            )}
          </div>
          <div className="mt-8 flex justify-center">
            <ShareButtons url={shareUrl} title={tour.title} text={shareText} light />
          </div>
        </div>
      </section>

      {/* Other tours */}
      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow="Keep Exploring" title="You may also like" />
          <div className="mt-12">
            <TourCardGrid items={others} />
          </div>
        </div>
      </section>

      {lightboxIndex !== null && (
        <ImageLightbox
          images={tour.gallery}
          index={lightboxIndex}
          alt={tour.title}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  );
}
