import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { useFaqs, usePageHero } from '@/lib/hooks';
import { images } from '@/data/images';
import { Link } from 'react-router-dom';
import { useMeta, useJsonLd } from '@/lib/seo';

export default function Faq() {
  const faqs = useFaqs();
  const hero = usePageHero('faq');
  const [open, setOpen] = useState<number | null>(0);
  useMeta({
    title: 'FAQ',
    description:
      'Answers to common questions about traveling to Rwanda — visas, safety, gorilla permits, best time to visit, packing, and what to expect on your trip.',
    path: '/faq',
    image: images.forestTrail,
  });
  useJsonLd(
    'faq',
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      : null
  );

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title ?? ''}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.forestTrail}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          {faqs.length === 0 && (
            <p className="rounded-2xl bg-white p-12 text-center text-charcoal-400 ring-1 ring-beige-200">No FAQs published yet.</p>
          )}
          <div className="space-y-4">
            {faqs.map((faq, i) => {
              const isOpen = open === i;
              return (
                <Reveal key={faq.id} delay={i * 50}>
                  <div className={`overflow-hidden rounded-2xl bg-white ring-1 transition-all duration-300 ${isOpen ? 'ring-gold-400 shadow-md' : 'ring-beige-200'}`}>
                    <button
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="font-display text-base font-bold text-charcoal-900 md:text-lg">{faq.question}</span>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${isOpen ? 'bg-gold-500 text-forest-950' : 'bg-beige-100 text-charcoal-500'}`}>
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                    <div className={`grid transition-all duration-400 ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <p className="px-6 pb-5 text-sm leading-relaxed text-charcoal-600">{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-12 rounded-3xl bg-forest-800 p-8 text-center text-white">
            <h2 className="font-display text-2xl font-bold">Still have questions?</h2>
            <p className="mt-3 text-sm text-white/75">Our team is here to help you plan with confidence.</p>
            <Link
              to="/contact"
              className="mt-6 inline-flex rounded-full bg-gold-500 px-7 py-3.5 text-sm font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400"
            >
              Contact us
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
