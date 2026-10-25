import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { useGallery, usePageHero } from '@/lib/hooks';
import { images } from '@/data/images';
import { useMeta, SITE_NAME } from '@/lib/seo';

export default function Gallery() {
  const { items, categories } = useGallery();
  const hero = usePageHero('gallery');
  const [active, setActive] = useState('All');
  const [lightbox, setLightbox] = useState<string | null>(null);
  useMeta({
    title: 'Gallery',
    description:
      `Rwanda in pictures — mountain gorillas, Akagera wildlife, Lake Kivu landscapes, Nyungwe rainforest, and Rwandan culture from ${SITE_NAME}.`,
    path: '/gallery',
    image: images.canopyBridge,
  });

  const filtered = active === 'All' ? items : items.filter((g) => g.category === active);

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title ?? ''}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.canopyBridge}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* Filters */}
          <Reveal className="mb-10 flex flex-wrap items-center justify-center gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActive(cat)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                  active === cat
                    ? 'bg-forest-700 text-white shadow-md'
                    : 'bg-white text-charcoal-600 ring-1 ring-beige-300 hover:ring-gold-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </Reveal>

          {/* Masonry grid */}
          {filtered.length === 0 ? (
            <p className="rounded-2xl bg-white p-12 text-center text-charcoal-400 ring-1 ring-beige-200">No photos in this category yet.</p>
          ) : (
            <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
              {filtered.map((item, i) => (
                <Reveal key={item.id} delay={(i % 4) * 60}>
                  <button
                    onClick={() => setLightbox(item.image_url)}
                    className="group relative block w-full overflow-hidden rounded-2xl"
                  >
                    <img
                      src={item.image_url}
                      alt={item.alt_text ?? 'gallery image'}
                      loading="lazy" decoding="async"
                      className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-forest-950/0 transition-colors duration-300 group-hover:bg-forest-950/30" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-charcoal-700 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                      {item.category}
                    </span>
                    <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-forest-800 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </button>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950/90 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            onClick={() => setLightbox(null)}
            aria-label="Close lightbox"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightbox}
            alt="enlarged gallery image"
            className="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
