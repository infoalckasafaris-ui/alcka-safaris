import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Users, Globe, Leaf, Mail, Phone, Star, Quote } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { images } from '@/data/images';
import { useHomeStats, useAboutContent, useAboutValues, useTeamMembers, useTestimonials, useHomeContent } from '@/lib/hooks';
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
  const team = useTeamMembers();
  const testimonials = useTestimonials();
  // Heading/background for the testimonials section are still edited under
  // Admin -> Home Page -> Testimonials (home_content table) even though the
  // section itself now renders here - reusing that existing field instead
  // of duplicating it onto about_content.
  const homeContent = useHomeContent();
  useMeta({
    title: content.seo_title || 'About Us',
    description:
      content.seo_description ||
      `A locally owned Rwandan team devoted to authentic, sustainable travel — meet the people behind ${SITE_NAME} and our mission to share the real Rwanda.`,
    path: '/about',
    // Not gated-off entirely with the rest of content while loading — only
    // skip it while still loading so the og:image/twitter:image meta tags
    // are never briefly set to the stock fallback, which some browsers
    // opportunistically prefetch even though nothing on screen ever shows
    // it (confirmed via network trace — no visible flash, but a wasted
    // fetch of the wrong photo).
    image: content.loading ? undefined : (content.hero_image_url || images.gorillaFoliage),
  });
  return (
    <>
      <PageHero
        eyebrow={content.hero_eyebrow ?? ''}
        title={content.hero_title ?? ''}
        subtitle={content.hero_subtitle ?? ''}
        image={content.hero_image_url || images.gorillaFoliage}
        loading={content.loading}
      />

      {/* Story */}
      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <Reveal className="relative">
              {/* Fixed-aspect placeholder avoids both the wrong-photo
                  flash (content.story_image_url starts null until the CMS
                  fetch resolves) and a layout jump once the real photo
                  swaps in. */}
              <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-beige-100 shadow-xl">
                {!content.loading && (
                  <img
                    src={content.story_image_url || images.travelersSavanna}
                    alt={content.story_image_alt || ''}
                    loading="lazy" decoding="async"
                    className="h-full w-full object-cover"
                  />
                )}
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

      {/* Team */}
      {team.length > 0 && (
        <section className="bg-white py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="The People" title="Meet the team" />
            <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((member, i) => (
                <Reveal key={member.id} delay={i * 80}>
                  <div className="group">
                    <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-beige-100">
                      {member.photo_url && (
                        <img
                          src={member.photo_url}
                          alt={member.photo_alt || member.full_name}
                          loading="lazy" decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-charcoal-900">{member.full_name}</h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-gold-600">{member.role}</p>
                    {member.bio && <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{member.bio}</p>}
                    {(member.email || member.phone) && (
                      <div className="mt-4 flex flex-col gap-1.5 text-sm text-charcoal-600">
                        {member.email && (
                          <a href={`mailto:${member.email}`} className="flex items-center gap-2 hover:text-forest-700">
                            <Mail className="h-4 w-4 shrink-0 text-forest-700" /> {member.email}
                          </a>
                        )}
                        {member.phone && (
                          <a href={`tel:${member.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-forest-700">
                            <Phone className="h-4 w-4 shrink-0 text-forest-700" /> {member.phone}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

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

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="relative overflow-hidden bg-forest-900 py-24 text-white">
          {!homeContent.loading && (
            <img
              src={homeContent.testimonials_bg_image_url || images.canopyBridge}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />
          )}
          <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading
              eyebrow={homeContent.testimonials_eyebrow ?? undefined}
              title={homeContent.testimonials_title ?? ''}
              description={homeContent.testimonials_description ?? undefined}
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
