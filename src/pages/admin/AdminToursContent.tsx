import { useEffect, useState } from 'react';
import { Loader2, Save, Upload, Image as ImageIcon } from 'lucide-react';
import { fetchToursContent, updateToursContent, uploadToursHeroImage } from '@/lib/api/toursContent';
import type { ToursContentRow } from '@/lib/types';
import { PageHeader } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-charcoal-400">{hint}</span>}
    </label>
  );
}

export default function AdminToursContent() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<Partial<ToursContentRow>>({});
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchToursContent();
      setForm(data ?? {});
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load Tours page content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (field: keyof ToursContentRow, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToursHeroImage(file);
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
      await updateToursContent(form);
      toast.success('Tours page content saved. Refresh the public page to see it.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-charcoal-400">Loading Tours page content…</div>;

  if (loadError) {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
        Unable to load content. {loadError}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Tours Page Hero"
        description="Edit the banner shown at the top of the public Tours page. Individual tour packages are managed in Admin → Tours."
      />

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Hero</p>
          <Field label="Eyebrow"><input className="input-lux" value={form.hero_eyebrow ?? ''} onChange={(e) => update('hero_eyebrow', e.target.value)} /></Field>
          <Field label="Title"><input className="input-lux" value={form.hero_title ?? ''} onChange={(e) => update('hero_title', e.target.value)} /></Field>
          <Field label="Subtitle"><textarea className="input-lux min-h-[70px] resize-y" value={form.hero_subtitle ?? ''} onChange={(e) => update('hero_subtitle', e.target.value)} /></Field>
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

        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">SEO (optional)</p>
          <Field label="SEO Title"><input className="input-lux" value={form.seo_title ?? ''} onChange={(e) => update('seo_title', e.target.value)} maxLength={70} /></Field>
          <Field label="SEO Description"><textarea className="input-lux min-h-[70px] resize-y" value={form.seo_description ?? ''} onChange={(e) => update('seo_description', e.target.value)} maxLength={160} /></Field>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
        >
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
        </button>
      </div>
    </div>
  );
}
