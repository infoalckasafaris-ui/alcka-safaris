import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import ServiceIcon from '@/components/ServiceIcon';
import { images } from '@/data/images';
import { usePageHero, useServices, useSettings } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';
import { buildWhatsAppLink } from '@/lib/whatsapp';

// "Our Services" page. The list itself is edited under Admin -> Services;
// the banner under Admin -> Page Heroes -> Our Services.
export default function Services() {
  const hero = usePageHero('services');
  const { services, loading } = useServices();
  const settings = useSettings();
  useMeta({
    title: 'Our Services',
    description: `Airport transfers, private transport, guides, hotel booking and more — the travel services ${SITE_NAME} offers across Rwanda.`,
    path: '/services',
    image: hero.hero_image_url || images.safariJeep,
  });
  const whatsappHref = buildWhatsAppLink(
    settings?.whatsapp,
    `Hello ${SITE_NAME}, I would like to ask about your services.`
  );

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title ?? ''}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.safariJeep}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading eyebrow="What We Offer" title="Services for every part of your journey" />
          {loading && services.length === 0 ? (
            <p className="mt-14 text-center text-charcoal-400">Loading services…</p>
          ) : services.length === 0 ? (
            <p className="mt-14 rounded-2xl bg-white p-12 text-center text-charcoal-400 ring-1 ring-beige-200">
              Our services list is being updated. Contact us and we will be glad to help with anything you need.
            </p>
          ) : (
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, i) => (
                <Reveal key={service.id} delay={(i % 3) * 80}>
                  <div className="group h-full rounded-3xl bg-white p-8 shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-black/5">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-700 text-gold-300 transition-colors duration-300 group-hover:bg-gold-500 group-hover:text-forest-950">
                      <ServiceIcon name={service.icon} />
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold text-charcoal-900">{service.title}</h3>
                    {service.description && (
                      <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{service.description}</p>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-forest-950 py-20">
        <div className="mx-auto max-w-3xl px-5 text-center lg:px-8">
          <Reveal>
            <h2 className="font-display text-3xl font-bold text-white text-balance md:text-4xl">Need one of our services?</h2>
            <p className="mt-4 text-white/75">
              Tell us your dates and what you need. We will reply with a quote, usually within 24 hours.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400"
              >
                Request a Quote <ArrowRight className="h-4 w-4" />
              </Link>
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
                </a>
              )}
              <Link
                to="/tours"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                See Tour Packages
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
