import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube, Linkedin, Send, Check, Loader2 } from 'lucide-react';
import { useSettings } from '@/lib/hooks';
import { subscribeNewsletter } from '@/lib/api/newsletter';
import { SITE_NAME } from '@/lib/seo';
import QRCodeImage from '@/components/QRCodeImage';

export default function Footer() {
  const settings = useSettings();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    try {
      await subscribeNewsletter(email);
      setStatus('sent');
      setEmail('');
      setTimeout(() => setStatus('idle'), 3500);
    } catch {
      setStatus('error');
    }
  };

  const socialLinks = [
    { Icon: Facebook, url: settings?.facebook_url, label: 'Facebook' },
    { Icon: Instagram, url: settings?.instagram_url, label: 'Instagram' },
    { Icon: Twitter, url: settings?.twitter_url, label: 'Twitter' },
    { Icon: Youtube, url: settings?.youtube_url, label: 'YouTube' },
    { Icon: Linkedin, url: settings?.linkedin_url, label: 'LinkedIn' },
  ].filter((s): s is { Icon: typeof Facebook; url: string; label: string } => !!s.url?.trim() && s.url !== '#');

  return (
    <footer className="bg-forest-950 text-white/70">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3">
              {settings?.logo_url ? (
                <img src={settings.logo_url} alt={SITE_NAME} className="h-11 w-11 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500 text-forest-950">
                  <Compass className="h-5 w-5" strokeWidth={2.4} />
                </span>
              )}
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold text-white">Alcka</span>
                <span className="text-[0.6rem] uppercase tracking-wide2 text-gold-300">Safaris & Tours</span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              {settings?.footer_description ?? "Discover the Land of a Thousand Hills. We craft luxury journeys through Rwanda's breathtaking landscapes, wildlife, and culture with a commitment to sustainable tourism."}
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socialLinks.map(({ Icon, url, label }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/70 transition-all duration-300 hover:bg-gold-500 hover:text-forest-950"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Quick Links</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {[
                { label: 'Home', path: '/' },
                { label: 'About Us', path: '/about' },
                { label: 'Tour Packages', path: '/tours' },
                { label: 'Destinations', path: '/destinations' },
                { label: 'Gallery', path: '/gallery' },
                { label: 'Blog', path: '/blog' },
                { label: 'Book a Tour', path: '/booking' },
              ].map((l) => (
                <li key={l.path}>
                  <Link to={l.path} className="transition-colors hover:text-gold-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Contact</h3>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{settings?.address ?? 'KG 7 Avenue, Kigali, Rwanda'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={`tel:${(settings?.phone ?? '+250788123456').replace(/\s/g, '')}`} className="transition-colors hover:text-gold-300">{settings?.phone ?? '+250 788 123 456'}</a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold-400" />
                <a href={`mailto:${settings?.email ?? 'hello@alckasafaris.com'}`} className="transition-colors hover:text-gold-300">{settings?.email ?? 'hello@alckasafaris.com'}</a>
              </li>
              <li className="text-white/50">{settings?.business_hours ?? 'Mon–Sat · 8:00 AM – 6:00 PM'}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">Newsletter</h3>
            <p className="mt-5 text-sm text-white/60">{settings?.newsletter_blurb ?? 'Get travel inspiration and exclusive offers from Rwanda delivered to your inbox.'}</p>
            <form onSubmit={submit} className="mt-4">
              <div className="flex overflow-hidden rounded-full border border-white/15 bg-white/5 focus-within:border-gold-400">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  disabled={status === 'loading'}
                  className="flex shrink-0 items-center justify-center bg-gold-500 px-4 text-forest-950 transition-colors hover:bg-gold-400 disabled:opacity-60"
                >
                  {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : status === 'sent' ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                </button>
              </div>
              {status === 'sent' && <p className="mt-2 text-xs text-gold-300">Thank you for subscribing!</p>}
              {status === 'error' && <p className="mt-2 text-xs text-red-300">Something went wrong. Please try again.</p>}
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center gap-6 border-t border-white/10 pt-10 sm:flex-row sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Connect with {SITE_NAME}</h3>
            <p className="mt-2 max-w-xs text-sm text-white/60">
              Scan to book your adventure, chat on WhatsApp, or reach our team &mdash; all in one place.
            </p>
            <Link to="/connect" className="mt-3 inline-block text-sm font-semibold text-gold-300 transition-colors hover:text-gold-200">
              Or visit the Connect page &rarr;
            </Link>
          </div>
          <Link to="/connect" aria-label="Open the Connect page" className="shrink-0 rounded-2xl bg-white p-3">
            <QRCodeImage value={`${window.location.origin}/connect`} size={112} />
          </Link>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 md:flex-row">
          <p>&copy; {new Date().getFullYear()} {settings?.company_name ?? SITE_NAME}. All rights reserved.</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <li><Link to="/privacy-policy" className="transition-colors hover:text-gold-300">Privacy Policy</Link></li>
            <li><Link to="/terms-conditions" className="transition-colors hover:text-gold-300">Terms &amp; Conditions</Link></li>
            <li><Link to="/cookie-policy" className="transition-colors hover:text-gold-300">Cookie Policy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
