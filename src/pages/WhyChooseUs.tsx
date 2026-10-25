import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Route, Car, Clock, ShieldCheck, Leaf } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { images } from '@/data/images';
import { useHomeFeatures, useWhyChooseUsContent } from '@/lib/hooks';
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

export default function WhyChooseUs() {
  const features = useHomeFeatures();
  const content = useWhyChooseUsContent();
  useMeta({
    title: content.seo_title || 'Why Choose Us',
    description:
      content.seo_description ||
      `Expert local guides, personalized itineraries, luxury transport, and 24/7 support — here is what sets ${SITE_NAME} apart on every Rwandan journey.`,
    path: '/why-choose-us',
    image: content.loading ? undefined : (content.hero_image_url || images.savannaJeep),
  });
  return (
    <>
      <PageHero
        eyebrow={content.hero_eyebrow ?? ''}
        title={content.hero_title ?? ''}
        subtitle={content.hero_subtitle ?? ''}
        image={content.hero_image_url || images.savannaJeep}
        loading={content.loading}
      />

      {/* Feature cards */}
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.difference_eyebrow ?? undefined}
            title={content.difference_title ?? ''}
            description={content.difference_description ?? undefined}
          />
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <Reveal key={feature.id} delay={i * 80}>
                <div className="group relative h-full overflow-hidden rounded-3xl bg-white p-8 shadow-sm ring-1 ring-black/5 transition-all duration-400 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-black/5">
                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold-100 opacity-0 transition-opacity duration-400 group-hover:opacity-100" />
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-700 text-gold-300 transition-colors duration-400 group-hover:bg-gold-500 group-hover:text-forest-950">
                    <FeatureIcon name={feature.icon} />
                  </div>
                  <h3 className="relative mt-6 font-display text-xl font-bold text-charcoal-900">{feature.title}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-charcoal-500">{feature.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.steps_eyebrow ?? undefined}
            title={content.steps_title ?? ''}
          />
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {content.steps.map((step, i) => (
              <Reveal key={step.num} delay={i * 100}>
                <div className="relative">
                  <span className="font-display text-5xl font-bold text-gold-200">{step.num}</span>
                  <h3 className="mt-3 font-display text-lg font-bold text-charcoal-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{step.text}</p>
                  {i < content.steps.length - 1 && (
                    <span className="absolute right-0 top-6 hidden h-px w-12 bg-gold-200 lg:block" />
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-forest-900 py-20">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl text-balance">
              {content.cta_heading}
            </h2>
            <Link
              to={content.cta_button_link || '/booking'}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400"
            >
              {content.cta_button_text}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
