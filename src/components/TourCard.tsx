import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export type TourCardData = {
  id?: string;
  slug: string;
  title: string;
  duration: string;
  tagline: string;
  image: string;
  difficulty: string;
};

export default function TourCard({ tour }: { tour: TourCardData }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg shadow-black/5 ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/15">
      <div className="relative h-60 overflow-hidden">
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
        <span className="absolute bottom-4 left-4 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {tour.difficulty}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-xl font-bold text-charcoal-900">{tour.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-500">{tour.tagline}</p>

        <div className="mt-4 flex items-center justify-end border-t border-beige-200 pt-4">
          <Link
            to={`/tours/${tour.slug}`}
            className="group/btn flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:bg-forest-800"
          >
            View Tour
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" />
          </Link>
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
