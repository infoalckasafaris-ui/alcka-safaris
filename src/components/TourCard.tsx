import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatUsd, type TourPrice } from '@/lib/price';

export type TourCardData = {
  id?: string;
  slug: string;
  title: string;
  duration: string;
  tagline: string;
  image: string;
  difficulty: string;
  price?: TourPrice | null;
};

export function TourPriceTag({ price, size = 'md', light = false }: { price?: TourPrice | null; size?: 'md' | 'lg'; light?: boolean }) {
  const main = size === 'lg' ? 'text-3xl' : 'text-lg';
  if (!price) {
    return <p className={`text-sm font-semibold ${light ? 'text-beige-200' : 'text-charcoal-500'}`}>Price on request</p>;
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      {price.original != null && (
        <span className={`text-sm line-through ${light ? 'text-beige-300' : 'text-charcoal-400'}`}>
          <span className="sr-only">Original price was </span>
          {formatUsd(price.original)}
        </span>
      )}
      <span className={`${main} font-bold ${light ? 'text-white' : 'text-charcoal-900'}`}>
        {price.original != null && <span className="sr-only">Current price is </span>}
        {formatUsd(price.current)}
      </span>
    </p>
  );
}

export default function TourCard({ tour }: { tour: TourCardData }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg shadow-black/5 ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/15">
      <Link to={`/tours/${tour.slug}`} className="relative block h-60 overflow-hidden" aria-label={tour.title}>
        <img
          src={tour.image}
          alt={`${tour.title}`}
          loading="lazy" decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-gold-500 px-3 py-1 text-xs font-semibold text-forest-950">
          {tour.duration}
        </span>
        {tour.price?.onSale && (
          <span className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold-600 text-xs font-bold text-white shadow-lg">
            Sale!
          </span>
        )}
        <span className="absolute bottom-4 left-4 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {tour.difficulty}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold text-charcoal-900">
          <Link to={`/tours/${tour.slug}`} className="hover:text-forest-700">{tour.title}</Link>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-500">{tour.tagline}</p>

        <div className="mt-4 border-t border-beige-200 pt-4">
          <TourPriceTag price={tour.price} />
          <div className="mt-3 flex items-center gap-2">
            <Link
              to={`/booking?tour=${tour.slug}`}
              className="rounded-full bg-forest-700 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors duration-300 hover:bg-forest-800"
            >
              Book Now
            </Link>
            <Link
              to={`/tours/${tour.slug}`}
              className="group/btn ml-auto flex items-center gap-1 text-sm font-semibold text-forest-700 hover:text-forest-900"
            >
              View Tour
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function TourCardGrid({ items }: { items: TourCardData[] }) {
  return (
    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((tour) => (
        <TourCard key={tour.slug} tour={tour} />
      ))}
    </div>
  );
}
