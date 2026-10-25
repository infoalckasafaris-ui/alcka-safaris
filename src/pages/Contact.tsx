import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, Check, Loader2 } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { images } from '@/data/images';
import { createMessage } from '@/lib/api/admin';
import { useSettings, usePageHero } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const settings = useSettings();
  const hero = usePageHero('contact');
  useMeta({
    title: 'Contact Us',
    description:
      settings?.contact_seo_description ||
      `Get in touch with ${SITE_NAME} — questions, custom trip requests, or booking inquiries. We typically reply within 24 hours.`,
    path: '/contact',
    image: images.kigaliDay,
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setStatus('loading');
    setErrorMsg('');
    try {
      await createMessage({
        name: form.name,
        email: form.email,
        subject: form.subject || undefined,
        message: form.message,
      });
      setStatus('sent');
      setForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 3500);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send message.');
    }
  };

  const contactCards = [
    { icon: Phone, label: 'Phone', value: settings?.phone ?? '+250 788 123 456', href: `tel:${(settings?.phone ?? '+250788123456').replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email', value: settings?.email ?? 'hello@alckasafaris.com', href: `mailto:${settings?.email ?? 'hello@alckasafaris.com'}` },
    { icon: MapPin, label: 'Address', value: settings?.address ?? 'KG 7 Avenue, Kigali, Rwanda', href: null },
    { icon: Clock, label: 'Business Hours', value: settings?.business_hours ?? 'Mon–Sat · 8:00 AM – 6:00 PM', href: null },
  ];

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={settings?.contact_heading || "Let's start a conversation"}
        subtitle={settings?.contact_subtitle || 'Questions, custom requests, or just saying hello — we would love to hear from you.'}
        image={hero.hero_image_url || images.kigaliDay}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* Contact cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {contactCards.map((c, i) => (
              <Reveal key={c.label} delay={i * 70}>
                <div className="h-full rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-black/5 transition-transform duration-300 hover:-translate-y-1">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-gold-300">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-charcoal-400">{c.label}</h3>
                  {c.href ? (
                    <a href={c.href} className="mt-1.5 block text-sm font-semibold text-charcoal-800 transition-colors hover:text-forest-700">{c.value}</a>
                  ) : (
                    <p className="mt-1.5 text-sm font-semibold text-charcoal-800">{c.value}</p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>

          {/* Form + map */}
          <div className="mt-12 grid gap-7 lg:grid-cols-2">
            <Reveal>
              <form onSubmit={submit} className="rounded-3xl bg-white p-7 shadow-xl ring-1 ring-black/5 md:p-9">
                <h2 className="font-display text-2xl font-bold text-charcoal-900">Send us a message</h2>
                <div className="mt-6 space-y-5">
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Your Name</span>
                    <input className="input-lux" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Email</span>
                    <input className="input-lux" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@email.com" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Subject</span>
                    <input className="input-lux" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Booking inquiry, custom tour, etc." />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Message</span>
                    <textarea className="input-lux min-h-[140px] resize-y" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help you plan your Rwanda adventure?" />
                  </label>
                </div>
                <button type="submit" disabled={status === 'loading'} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 py-3.5 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 disabled:opacity-60">
                  {status === 'loading' ? <><Loader2 className="h-5 w-5 animate-spin" /> Sending...</> : status === 'sent' ? <><Check className="h-5 w-5" /> Message sent!</> : <><Send className="h-5 w-5" /> Send Message</>}
                </button>
                {status === 'error' && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700 ring-1 ring-red-200">{errorMsg}</p>}
                {status === 'sent' && <p className="mt-3 text-center text-sm text-forest-700">Thank you! We will get back to you soon.</p>}
              </form>
            </Reveal>

            <Reveal delay={150}>
              <div className="h-full overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-black/5">
                <div className="relative h-full min-h-[420px] bg-forest-100">
                  {/*
                    Keyless Google Maps embed driven by the real configured
                    address (settings.address) — no coordinates are invented.
                    This informally-supported `output=embed` URL form works
                    without an API key but isn't Google's officially
                    guaranteed embed method; if reliability issues ever show
                    up in production, switch to the Maps Embed API with a
                    real API key instead.
                  */}
                  <iframe
                    title="Office location map"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(settings?.address ?? 'KG 7 Avenue, Kigali, Rwanda')}&output=embed`}
                    className="h-full min-h-[420px] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
