import type { ReactNode } from 'react';

type PageHeroProps = {
  title: string;
  subtitle?: string;
  image: string;
  eyebrow?: string;
  children?: ReactNode;
};

export default function PageHero({ title, subtitle, image, eyebrow, children }: PageHeroProps) {
  return (
    <section className="relative flex min-h-[52vh] items-end overflow-hidden">
      <div className="absolute inset-0">
        <img src={image} alt={`${title}`} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/50 to-forest-950/30" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-32 lg:px-8 lg:pb-20">
        {eyebrow && (
          <p className="mb-3 animate-fade-in text-sm font-semibold uppercase tracking-wide2 text-gold-300">
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl animate-fade-up font-display text-4xl font-bold leading-tight text-white text-balance md:text-5xl lg:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-white/80" style={{ animationDelay: '120ms' }}>
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
