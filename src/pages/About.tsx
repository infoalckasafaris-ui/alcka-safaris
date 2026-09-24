import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Users, Globe, Leaf } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { images } from '@/data/images';
import { useHomeStats, useAboutContent, useAboutValues } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';

const iconMap = {
  Heart,
  Leaf,
  Users,
  Globe,
} as const;

function ValueIcon({ name }: { name: string }) {
  const Icon = (iconMap as Record<string, React.ComponentType<{ className?: string }>>)[name];
  return Icon ? <Icon className="h-6 w-6" /> : null;
}

export default function About() {
  const stats = useHomeStats();
  const content = useAboutContent();
  const values = useAboutValues();
  useMeta({
    title: content.seo_title || 'About Us',
    description:
      content.seo_description ||
      `A locally owned Rwandan team devoted to authentic, sustainable travel — meet the people behind ${SITE_NAME} and our mission to share the real Rwanda.`,
    path: '/about',
    image: content.hero_image_url || images.gorillaFoliage,
  });
  return (
    <>
      <PageHero
        eyebrow={content.hero_eyebrow ?? ''}
        title={content.hero_title ?? ''}
        subtitle={content.hero_subtitle ?? ''}
        image={content.hero_image_url || images.gorillaFoliage}
      />

      {/* Story */}
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <Reveal className="relative">
              <img
                src={content.story_image_url || images.travelersSavanna}
                alt={content.story_image_alt || ''}
                loading="lazy" decoding="async"
                className="rounded-3xl object-cover shadow-xl"
              />
              <div className="absolute -bottom-6 right-0 hidden rounded-2xl bg-forest-800 p-6 text-white shadow-xl md:block lg:-right-6">
                <p className="font-display text-3xl font-bold text-gold-300">{content.story_badge_value}</p>
                <p className="text-xs uppercase tracking-wide text-white/70">{content.story_badge_label}</p>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <p className="mb-3 text-sm font-semibold uppercase tracking-wide2 text-gold-600">{content.story_eyebrow}</p>
              <h2 className="font-display text-3xl font-bold leading-tight text-charcoal-900 md:text-4xl text-balance">
                {content.story_heading}
              </h2>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-charcoal-600">
                {[content.story_paragraph_1, content.story_paragraph_2, content.story_paragraph_3, content.story_paragraph_4]
                  .filter(Boolean)
                  .map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-7 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-3xl bg-forest-900 p-9 text-white">
                <p className="text-sm font-semibold uppercase tracking-wide2 text-gold-300">{content.mission_eyebrow}</p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-snug">
                  {content.mission_heading}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-white/75">
                  {content.mission_description}
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="h-full rounded-3xl border border-gold-300 bg-gold-50 p-9">
                <p className="text-sm font-semibold uppercase tracking-wide2 text-gold-700">{content.vision_eyebrow}</p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-charcoal-900">
                  {content.vision_heading}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-charcoal-600">
                  {content.vision_description}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading
            eyebrow={content.values_eyebrow ?? undefined}
            title={content.values_title ?? ''}
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.id} delay={i * 80}>
                <div className="h-full rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1.5">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-700 text-gold-300">
                    <ValueIcon name={v.icon} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-charcoal-900">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-500">{v.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-forest-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat) => (
              <Reveal key={stat.label} className="text-center">
                <div className="font-display text-4xl font-bold text-gold-300 md:text-5xl">
                  {stat.value.toLocaleString()}{stat.suffix}
                </div>
                <p className="mt-2 text-sm uppercase tracking-wide text-white/70">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-bold text-charcoal-900 md:text-4xl text-balance">
              {content.cta_heading}
            </h2>
            <Link
              to={content.cta_button_link || '/booking'}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 hover:shadow-xl hover:shadow-gold-500/30"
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
