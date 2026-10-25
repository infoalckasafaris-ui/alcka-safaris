import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Check, ArrowRight, Calendar, Users, Sparkles, Loader2 } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { createBooking } from '@/lib/api/bookings';
import { useTours, usePageHero } from '@/lib/hooks';
import type { BookingRow } from '@/lib/types';
import { images } from '@/data/images';
import { useMeta } from '@/lib/seo';

const budgetRanges = ['Under $500', '$500 – $1,500', '$1,500 – $3,000', '$3,000 – $5,000', '$5,000+'];
const accommodations = ['Budget', 'Mid-range', 'Luxury', 'Ultra-luxury'];
const transportOptions = ['Private 4x4', 'Shared vehicle', 'Self-drive', 'No preference'];

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  country: string;
  arrival_date: string;
  departure_date: string;
  adults: number;
  children: number;
  preferred_tour: string;
  budget_range: string;
  accommodation: string;
  transportation: string;
  special_requests: string;
};

const empty: FormState = {
  full_name: '',
  email: '',
  phone: '',
  country: '',
  arrival_date: '',
  departure_date: '',
  adults: 1,
  children: 0,
  preferred_tour: '',
  budget_range: '',
  accommodation: '',
  transportation: '',
  special_requests: '',
};

export default function Booking() {
  const [params] = useSearchParams();
  const { tours } = useTours();
  const hero = usePageHero('booking');
  const [form, setForm] = useState<FormState>(empty);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<BookingRow | null>(null);
  useMeta({
    title: 'Book Your Adventure',
    description:
      'Start planning your Rwandan journey — share your travel dates and preferences and our team will craft a personalized itinerary within 24 hours, no obligation.',
    path: '/booking',
    image: images.travelersJeep,
  });

  useEffect(() => {
    const tourParam = params.get('tour');
    if (tourParam) setForm((f) => ({ ...f, preferred_tour: tourParam }));
  }, [params]);

  const update = (field: keyof FormState, value: string | number) =>
    setForm((f) => ({ ...f, [field]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    const selectedTour = tours.find((t) => t.slug === form.preferred_tour);
    try {
      const data = await createBooking({
        ...form,
        tour_id: selectedTour?.id ?? null,
      });
      setConfirmation(data);
      setStatus('success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  if (status === 'success' && confirmation) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-beige-50 px-5 py-32">
        <Reveal className="mx-auto max-w-xl rounded-3xl bg-white p-9 text-center shadow-xl ring-1 ring-black/5">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-forest-700 text-gold-300">
            <Check className="h-10 w-10" />
          </span>
          <h1 className="mt-7 font-display text-3xl font-bold text-charcoal-900">Inquiry received!</h1>
          <p className="mt-4 text-base text-charcoal-600">
            Thank you, {confirmation.full_name.split(' ')[0]}. We have received your booking inquiry and our team will reach out to <span className="font-semibold text-forest-700">{confirmation.email}</span> within 24 hours with a personalized itinerary.
          </p>

          <div className="mt-7 space-y-2 rounded-2xl bg-beige-50 p-5 text-left text-sm ring-1 ring-beige-200">
            <div className="flex justify-between"><span className="text-charcoal-400">Reference</span><span className="font-mono font-semibold text-charcoal-700">#{confirmation.id.slice(0, 8).toUpperCase()}</span></div>
            {confirmation.preferred_tour && <div className="flex justify-between"><span className="text-charcoal-400">Tour</span><span className="font-semibold text-charcoal-700">{tours.find((t) => t.slug === confirmation.preferred_tour)?.title ?? 'Custom'}</span></div>}
            {confirmation.arrival_date && <div className="flex justify-between"><span className="text-charcoal-400">Arrival</span><span className="font-semibold text-charcoal-700">{confirmation.arrival_date}</span></div>}
            <div className="flex justify-between"><span className="text-charcoal-400">Travelers</span><span className="font-semibold text-charcoal-700">{confirmation.adults + confirmation.children} ({confirmation.adults} adults, {confirmation.children} children)</span></div>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/" className="rounded-full border border-forest-700 px-6 py-3 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-700 hover:text-white">Back to home</Link>
            <Link to="/tours" className="flex items-center justify-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400">Explore more tours <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title ?? ''}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.travelersJeep}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <Reveal>
            <form onSubmit={submit} className="rounded-3xl bg-white p-7 shadow-xl ring-1 ring-black/5 md:p-9">
              <h2 className="font-display text-2xl font-bold text-charcoal-900">Tell us about your trip</h2>

              {/* Contact */}
              <fieldset className="mt-7 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full Name" required>
                    <input className="input-lux" required value={form.full_name} onChange={(e) => update('full_name', e.target.value)} placeholder="Jane Doe" />
                  </Field>
                  <Field label="Email" required>
                    <input className="input-lux" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="jane@email.com" />
                  </Field>
                  <Field label="Phone" required>
                    <input
                      className="input-lux"
                      type="tel"
                      required
                      minLength={7}
                      pattern="^[-+\(\)0-9\s]{7,20}$"
                      title="Enter a valid phone number (7-20 digits, may include +, spaces, dashes, or parentheses)"
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="+1 555 000 0000"
                    />
                  </Field>
                  <Field label="Country">
                    <input className="input-lux" value={form.country} onChange={(e) => update('country', e.target.value)} placeholder="United States" />
                  </Field>
                </div>
              </fieldset>

              {/* Dates */}
              <fieldset className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Arrival Date">
                    <input className="input-lux" type="date" value={form.arrival_date} onChange={(e) => update('arrival_date', e.target.value)} />
                  </Field>
                  <Field label="Departure Date">
                    <input className="input-lux" type="date" value={form.departure_date} onChange={(e) => update('departure_date', e.target.value)} />
                  </Field>
                </div>
              </fieldset>

              {/* Travelers */}
              <fieldset className="mt-8">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Adults">
                    <NumberStepper value={form.adults} min={1} max={20} onChange={(v) => update('adults', v)} />
                  </Field>
                  <Field label="Children">
                    <NumberStepper value={form.children} min={0} max={20} onChange={(v) => update('children', v)} />
                  </Field>
                </div>
              </fieldset>

              {/* Tour + preferences */}
              <fieldset className="mt-8 space-y-5">
                <Field label="Preferred Tour">
                  <select className="input-lux" value={form.preferred_tour} onChange={(e) => update('preferred_tour', e.target.value)}>
                    <option value="">Not sure yet — help me decide</option>
                    {tours.map((t) => (
                      <option key={t.slug} value={t.slug}>{t.title} ({t.duration})</option>
                    ))}
                    <option value="custom">Fully custom itinerary</option>
                  </select>
                </Field>

                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="Budget Range">
                    <select className="input-lux" value={form.budget_range} onChange={(e) => update('budget_range', e.target.value)}>
                      <option value="">Select...</option>
                      {budgetRanges.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </Field>
                  <Field label="Accommodation">
                    <select className="input-lux" value={form.accommodation} onChange={(e) => update('accommodation', e.target.value)}>
                      <option value="">Select...</option>
                      {accommodations.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </Field>
                  <Field label="Transportation">
                    <select className="input-lux" value={form.transportation} onChange={(e) => update('transportation', e.target.value)}>
                      <option value="">Select...</option>
                      {transportOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Field>
                </div>

                <Field label="Special Requests">
                  <textarea className="input-lux min-h-[120px] resize-y" value={form.special_requests} onChange={(e) => update('special_requests', e.target.value)} placeholder="Dietary needs, accessibility, interests, occasions, or anything else we should know..." />
                </Field>
              </fieldset>

              {status === 'error' && (
                <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-gold-500 py-4 text-base font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'loading' ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Submitting...</>
                ) : (
                  <><Sparkles className="h-5 w-5" /> Submit Inquiry</>
                )}
              </button>
              <p className="mt-3 text-center text-xs text-charcoal-400">No payment required now — we'll reply with a tailored quote.</p>
            </form>
          </Reveal>

          <Reveal className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Calendar, title: '24-Hour Reply', text: 'A personalized itinerary in your inbox within a day.' },
              { icon: Users, title: 'Expert Guides', text: 'Local Rwandan guides on every journey.' },
              { icon: Check, title: 'No Obligation', text: 'Inquire freely — book only when you are ready.' },
            ].map((b) => (
              <div key={b.title} className="rounded-2xl bg-white p-5 text-center ring-1 ring-beige-200">
                <b.icon className="mx-auto h-6 w-6 text-gold-500" />
                <h3 className="mt-2 font-display text-sm font-bold text-charcoal-900">{b.title}</h3>
                <p className="mt-1 text-xs text-charcoal-500">{b.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">
        {label}{required && <span className="text-gold-600"> *</span>}
      </span>
      {children}
    </label>
  );
}

function NumberStepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} className="flex h-11 w-11 items-center justify-center rounded-xl bg-beige-100 text-lg font-bold text-charcoal-700 transition-colors hover:bg-beige-200" aria-label="Decrease">−</button>
      <span className="w-8 text-center font-display text-lg font-bold text-charcoal-900">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} className="flex h-11 w-11 items-center justify-center rounded-xl bg-beige-100 text-lg font-bold text-charcoal-700 transition-colors hover:bg-beige-200" aria-label="Increase">+</button>
    </div>
  );
}
