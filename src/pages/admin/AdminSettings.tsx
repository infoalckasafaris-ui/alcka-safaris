import { useEffect, useState } from 'react';
import { Loader2, Upload, Check, Save, Star } from 'lucide-react';
import { fetchSettings, updateSettings, uploadLogo } from '@/lib/api/admin';
import type { SettingsRow } from '@/lib/types';
import { PageHeader } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';

// Permissive but meaningful: must be empty (field is optional) or a
// well-formed http(s) URL — rejects obvious typos/garbage without being
// fussy about which domain it points to.
function isValidOptionalUrl(value: string | null | undefined): boolean {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState<Partial<SettingsRow>>({});
  const toast = useToast();

  const googleReviewsValid = isValidOptionalUrl(form.google_reviews_url);
  const tripadvisorValid = isValidOptionalUrl(form.tripadvisor_url);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchSettings();
        setForm(data ?? {});
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : 'Failed to load settings.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const update = (field: keyof SettingsRow, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadLogo(file);
      update('logo_url', url);
      toast.success('Logo uploaded.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!googleReviewsValid || !tripadvisorValid) {
      toast.error('Fix the invalid review link(s) before saving.');
      return;
    }
    setSaving(true);
    try {
      await updateSettings(form);
      setSaved(true);
      toast.success('Settings saved.');
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-charcoal-400">Loading settings…</div>;

  if (loadError) {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
        Unable to load settings. {loadError}
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Company Settings" description="Update your company information. Changes appear instantly on the website." />

      {/* Logo */}
      <div className="mb-6 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Company Logo</p>
        <div className="flex items-center gap-4">
          {form.logo_url ? (
            <img src={form.logo_url} alt="Logo" className="h-16 w-16 rounded-xl object-contain ring-1 ring-beige-200" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-beige-100 text-charcoal-300 text-xs">No logo</div>
          )}
          <label className="flex cursor-pointer items-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-800">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload Logo
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company Name"><input className="input-lux" value={form.company_name ?? ''} onChange={(e) => update('company_name', e.target.value)} /></Field>
          <Field label="Slogan"><input className="input-lux" value={form.slogan ?? ''} onChange={(e) => update('slogan', e.target.value)} /></Field>
          <Field label="Phone"><input className="input-lux" value={form.phone ?? ''} onChange={(e) => update('phone', e.target.value)} /></Field>
          <Field label="Email"><input className="input-lux" value={form.email ?? ''} onChange={(e) => update('email', e.target.value)} /></Field>
          <Field label="WhatsApp"><input className="input-lux" value={form.whatsapp ?? ''} onChange={(e) => update('whatsapp', e.target.value)} /></Field>
          <Field label="Address"><input className="input-lux" value={form.address ?? ''} onChange={(e) => update('address', e.target.value)} /></Field>
          <Field label="Business Hours"><input className="input-lux" value={form.business_hours ?? ''} onChange={(e) => update('business_hours', e.target.value)} /></Field>
        </div>

        <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Navigation</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Navbar CTA Button Text">
            <input className="input-lux" value={form.nav_cta_text ?? ''} onChange={(e) => update('nav_cta_text', e.target.value)} />
          </Field>
          <Field label="Navbar CTA Button Link">
            <input className="input-lux" value={form.nav_cta_link ?? ''} onChange={(e) => update('nav_cta_link', e.target.value)} />
          </Field>
        </div>

        <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Footer Content</p>
        <Field label="Footer Description">
          <textarea className="input-lux min-h-[70px] resize-y" value={form.footer_description ?? ''} onChange={(e) => update('footer_description', e.target.value)} />
        </Field>
        <Field label="Newsletter Signup Blurb">
          <textarea className="input-lux min-h-[60px] resize-y" value={form.newsletter_blurb ?? ''} onChange={(e) => update('newsletter_blurb', e.target.value)} />
        </Field>

        <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Social Media Links</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Facebook URL"><input className="input-lux" value={form.facebook_url ?? ''} onChange={(e) => update('facebook_url', e.target.value)} /></Field>
          <Field label="Instagram URL"><input className="input-lux" value={form.instagram_url ?? ''} onChange={(e) => update('instagram_url', e.target.value)} /></Field>
          <Field label="Twitter URL"><input className="input-lux" value={form.twitter_url ?? ''} onChange={(e) => update('twitter_url', e.target.value)} /></Field>
          <Field label="YouTube URL"><input className="input-lux" value={form.youtube_url ?? ''} onChange={(e) => update('youtube_url', e.target.value)} /></Field>
          <Field label="LinkedIn URL"><input className="input-lux" value={form.linkedin_url ?? ''} onChange={(e) => update('linkedin_url', e.target.value)} /></Field>
        </div>

        <p className="pt-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-charcoal-500">
          <Star className="h-3.5 w-3.5" /> Trust / Review Links
        </p>
        <p className="text-xs text-charcoal-400">Shown in the "Top Rated On" section below the homepage hero. Leave blank to hide a badge.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Google Reviews URL" error={!googleReviewsValid ? 'Must be a valid http(s) link.' : undefined}>
            <input
              className="input-lux"
              placeholder="https://g.page/r/..."
              value={form.google_reviews_url ?? ''}
              onChange={(e) => update('google_reviews_url', e.target.value)}
            />
          </Field>
          <Field label="Tripadvisor URL" error={!tripadvisorValid ? 'Must be a valid http(s) link.' : undefined}>
            <input
              className="input-lux"
              placeholder="https://www.tripadvisor.com/..."
              value={form.tripadvisor_url ?? ''}
              onChange={(e) => update('tripadvisor_url', e.target.value)}
            />
          </Field>
        </div>

        <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Default SEO</p>
        <p className="text-xs text-charcoal-400">Used for pages that don't have their own SEO override (e.g. About, Contact).</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Default SEO Title">
            <input className="input-lux" value={form.default_seo_title ?? ''} onChange={(e) => update('default_seo_title', e.target.value)} maxLength={70} />
          </Field>
          <Field label="Default SEO Description">
            <input className="input-lux" value={form.default_seo_description ?? ''} onChange={(e) => update('default_seo_description', e.target.value)} maxLength={160} />
          </Field>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Settings</>}
          </button>
          {saved && <span className="flex items-center gap-1.5 text-sm font-semibold text-forest-700"><Check className="h-4 w-4" /> Saved!</span>}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}
