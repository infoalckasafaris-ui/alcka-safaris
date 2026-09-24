import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fetchSettings, updateSettings } from '@/lib/api/admin';
import type { SettingsRow } from '@/lib/types';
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

export default function AdminContact() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<SettingsRow>>({});
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchSettings();
      setForm(data ?? {});
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load contact page content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (field: keyof SettingsRow, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings({
        contact_heading: form.contact_heading,
        contact_subtitle: form.contact_subtitle,
        contact_seo_description: form.contact_seo_description,
      });
      toast.success('Contact page content saved. Refresh the Contact page to see it.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-charcoal-400">Loading contact page content…</div>;

  if (loadError) {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
        Unable to load content. {loadError}
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Contact Page"
        description="Edit the introduction shown at the top of the public Contact page."
      />

      <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
        <Field label="Page Heading">
          <input className="input-lux" value={form.contact_heading ?? ''} onChange={(e) => update('contact_heading', e.target.value)} />
        </Field>
        <Field label="Page Subtitle">
          <textarea className="input-lux min-h-[70px] resize-y" value={form.contact_subtitle ?? ''} onChange={(e) => update('contact_subtitle', e.target.value)} />
        </Field>
        <Field label="SEO Description" hint="Leave blank to use the default description.">
          <textarea className="input-lux min-h-[70px] resize-y" value={form.contact_seo_description ?? ''} onChange={(e) => update('contact_seo_description', e.target.value)} maxLength={160} />
        </Field>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
        >
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
        </button>
      </div>

      <p className="mt-6 rounded-2xl bg-gold-50 p-5 text-sm text-charcoal-600 ring-1 ring-gold-200">
        Phone, email, address, business hours, and WhatsApp number are shared site-wide and managed in{' '}
        <Link to="/admin/settings" className="font-semibold text-forest-700 underline underline-offset-2">Admin → Settings</Link>.
      </p>
    </div>
  );
}
