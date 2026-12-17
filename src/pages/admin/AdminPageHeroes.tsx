import { useEffect, useState } from 'react';
import { Loader2, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { fetchPageHero, updatePageHero, uploadPageHeroImage, PAGE_HERO_SLUGS, type PageHeroSlug } from '@/lib/api/pageHeroes';
import type { PageHeroRow } from '@/lib/types';
import { PageHeader } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';

const SLUG_LABELS: Record<PageHeroSlug, string> = {
  blog: 'Blog',
  faq: 'FAQ',
  destinations: 'Destinations',
  booking: 'Booking',
  contact: 'Contact',
  connect: 'Connect',
  gallery: 'Gallery',
  services: 'Our Services',
};

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-charcoal-400">{hint}</span>}
    </label>
  );
}

export default function AdminPageHeroes() {
  const [slug, setSlug] = useState<PageHeroSlug>('blog');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<Partial<PageHeroRow>>({});
  const toast = useToast();

  const load = async (s: PageHeroSlug) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchPageHero(s);
      setForm(data ?? {});
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load page hero.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(slug); }, [slug]);

  const update = (field: keyof PageHeroRow, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPageHeroImage(file, slug);
      setForm((f) => ({ ...f, hero_image_url: url }));
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePageHero(slug, form);
      toast.success(`${SLUG_LABELS[slug]} hero saved. Refresh the public page to see it.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Page Heroes"
        description="Edit the banner image and text shown at the top of each of these pages. Home, About, Why Choose Us, and Tours have their own dedicated pages in this sidebar."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {PAGE_HERO_SLUGS.map((s) => (
          <button
            key={s}
            onClick={() => setSlug(s)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              slug === s ? 'bg-forest-700 text-white' : 'bg-white text-charcoal-600 ring-1 ring-beige-300 hover:ring-gold-400'
            }`}
          >
            {SLUG_LABELS[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading {SLUG_LABELS[slug]} hero…</div>
      ) : loadError ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load content. {loadError}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Hero</p>
            <Field label="Eyebrow"><input className="input-lux" value={form.hero_eyebrow ?? ''} onChange={(e) => update('hero_eyebrow', e.target.value)} /></Field>
            <Field
              label="Title"
              hint={slug === 'contact' ? 'Contact’s title is managed in Admin → Settings → Contact, not here.' : undefined}
            >
              <input
                className="input-lux"
                value={form.hero_title ?? ''}
                onChange={(e) => update('hero_title', e.target.value)}
                disabled={slug === 'contact'}
              />
            </Field>
            <Field
              label="Subtitle"
              hint={slug === 'contact' ? 'Contact’s subtitle is managed in Admin → Settings → Contact, not here.' : undefined}
            >
              <textarea
                className="input-lux min-h-[70px] resize-y"
                value={form.hero_subtitle ?? ''}
                onChange={(e) => update('hero_subtitle', e.target.value)}
                disabled={slug === 'contact'}
              />
            </Field>
          </div>

          <div className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Hero Image</p>
            <div className="flex items-start gap-4">
              {form.hero_image_url ? (
                <img src={form.hero_image_url} alt={form.hero_image_alt ?? ''} className="h-24 w-32 shrink-0 rounded-lg object-cover ring-1 ring-beige-200" />
              ) : (
                <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg bg-beige-100 text-charcoal-300">
                  <ImageIcon className="h-6 w-6" />
                </div>
              )}
              <div className="flex-1 space-y-3">
                <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800">
                  {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {form.hero_image_url ? 'Replace Image' : 'Upload Image'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
                <input
                  className="input-lux text-sm"
                  placeholder="Alt text"
                  value={form.hero_image_alt ?? ''}
                  onChange={(e) => update('hero_image_alt', e.target.value)}
                />
                {!form.hero_image_url && (
                  <p className="text-xs text-charcoal-400">No image uploaded yet — the public page currently shows its original default hero photo.</p>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
          >
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
          </button>
        </div>
      )}
    </div>
  );
}
