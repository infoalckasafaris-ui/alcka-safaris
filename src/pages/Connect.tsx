import { Link } from 'react-router-dom';
import { MessageCircle, Mail, Compass, PhoneCall, ArrowRight } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { useSettings, usePageHero } from '@/lib/hooks';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import { useMeta, SITE_NAME } from '@/lib/seo';
import { images } from '@/data/images';

// A single, fast quick-actions page for anyone landing here from the QR
// code in the footer. Every link/action is sourced from the same live
// Settings data used across the rest of the site (WhatsApp, email) - no
// hardcoded contact info.
export default function Connect() {
  const settings = useSettings();
  const hero = usePageHero('connect');
  useMeta({
    title: 'Connect With Us',
    description: `Quick ways to reach ${SITE_NAME} — book a tour, chat on WhatsApp, send an email, or get in touch with our team.`,
    path: '/connect',
    image: images.kigaliDay,
  });

  const whatsappLink = buildWhatsAppLink(settings?.whatsapp, `Hello! I'm interested in booking a tour with ${SITE_NAME}.`);

  const actions = [
    {
      icon: Compass,
      title: 'Book a Tour',
      text: 'Start planning your Rwandan adventure.',
      href: '/booking',
      external: false,
    },
    whatsappLink && {
      icon: MessageCircle,
      title: 'Chat on WhatsApp',
      text: 'Get quick answers from our team.',
      href: whatsappLink,
      external: true,
    },
    settings?.email && {
      icon: Mail,
      title: 'Send an Email',
      text: settings.email,
      href: `mailto:${settings.email}`,
      external: true,
    },
    {
      icon: PhoneCall,
      title: 'Contact Us',
      text: 'Reach our team with any question.',
      href: '/contact',
      external: false,
    },
  ].filter(Boolean) as { icon: typeof Compass; title: string; text: string; href: string; external: boolean }[];

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title || `Connect with ${SITE_NAME}`}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.kigaliDay}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-2xl px-5 lg:px-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {actions.map((action) => (
              <Reveal key={action.title}>
                {action.external ? (
                  <a
                    href={action.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full flex-col rounded-3xl bg-white p-6 shadow-lg shadow-black/5 ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300 transition-colors group-hover:bg-gold-500 group-hover:text-forest-950">
                      <action.icon className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 font-display text-lg font-bold text-charcoal-900">{action.title}</h2>
                    <p className="mt-1 flex-1 text-sm text-charcoal-500">{action.text}</p>
                    <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-forest-700">
                      Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </a>
                ) : (
                  <Link
                    to={action.href}
                    className="group flex h-full flex-col rounded-3xl bg-white p-6 shadow-lg shadow-black/5 ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300 transition-colors group-hover:bg-gold-500 group-hover:text-forest-950">
                      <action.icon className="h-6 w-6" />
                    </span>
                    <h2 className="mt-4 font-display text-lg font-bold text-charcoal-900">{action.title}</h2>
                    <p className="mt-1 flex-1 text-sm text-charcoal-500">{action.text}</p>
                    <span className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-forest-700">
                      Go <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
