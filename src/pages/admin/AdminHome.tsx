import { useEffect, useState } from 'react';
import {
  Loader2, Save, Upload, Plus, Pencil, Trash2, ChevronUp, ChevronDown, X, Image as ImageIcon, Video as VideoIcon,
} from 'lucide-react';
import {
  fetchHomeContent,
  updateHomeContent,
  uploadHomeImage,
  uploadHomeVideo,
  fetchAllHomeStatsAdmin,
  createHomeStat,
  updateHomeStat,
  deleteHomeStat,
  fetchAllHomeFeaturesAdmin,
  createHomeFeature,
  updateHomeFeature,
  deleteHomeFeature,
} from '@/lib/api/home';
import type { HomeContentRow, HomeStatRow, HomeFeatureRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

const ICON_OPTIONS = ['Compass', 'Route', 'Car', 'Clock', 'ShieldCheck', 'Leaf'];

const TABS = [
  { id: 'hero', label: 'Hero' },
  { id: 'stats', label: 'Statistics' },
  { id: 'mission', label: 'Mission' },
  { id: 'features', label: 'Why Choose Us' },
  { id: 'tours', label: 'Featured Tours' },
  { id: 'destinations', label: 'Featured Destinations' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'cta', label: 'Final CTA' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function AdminHome() {
  const [tab, setTab] = useState<TabId>('hero');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<HomeContentRow>>({});
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchHomeContent();
      setForm(data ?? {});
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load home page content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (field: keyof HomeContentRow, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateHomeContent(form);
      toast.success('Home page content saved. Refresh the homepage to see it.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save home page content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-charcoal-400">Loading home page content…</div>;

  if (loadError) {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
        Unable to load home page content. {loadError}
      </div>
    );
  }

  const showContentSave = tab !== 'stats';

  return (
    <div>
      <PageHeader
        title="Home Page"
        description="Edit the content shown on the public homepage — hero, statistics, section headings, and images."
      />

      <div className="mb-6 flex flex-wrap gap-2 border-b border-beige-200 pb-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id ? 'bg-forest-700 text-white' : 'bg-beige-100 text-charcoal-600 hover:bg-beige-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'hero' && <HeroTab form={form} update={update} setForm={setForm} toast={toast} />}
      {tab === 'stats' && <StatsTab />}
      {tab === 'mission' && <MissionTab form={form} update={update} setForm={setForm} toast={toast} />}
      {tab === 'features' && <FeaturesTab form={form} update={update} onSaveHeading={handleSave} savingHeading={saving} />}
      {tab === 'tours' && <ToursTab form={form} update={update} />}
      {tab === 'destinations' && <DestinationsTab form={form} update={update} />}
      {tab === 'testimonials' && <TestimonialsTab form={form} update={update} setForm={setForm} toast={toast} />}
      {tab === 'cta' && <CtaTab form={form} update={update} setForm={setForm} toast={toast} />}

      {showContentSave && tab !== 'features' && (
        <div className="mt-6 flex items-center gap-3">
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

// ============ shared bits ============

type FormProps = {
  form: Partial<HomeContentRow>;
  update: (field: keyof HomeContentRow, value: string) => void;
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

function ImageField({
  label, url, alt, onUrlChange, onAltChange, folder, toast,
}: {
  label: string;
  url: string;
  alt: string;
  onUrlChange: (v: string) => void;
  onAltChange: (v: string) => void;
  folder: string;
  toast: ReturnType<typeof useToast>;
}) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadHomeImage(file, folder);
      onUrlChange(uploaded);
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</p>
      <div className="flex items-start gap-4">
        {url ? (
          <img src={url} alt={alt} className="h-24 w-32 shrink-0 rounded-lg object-cover ring-1 ring-beige-200" />
        ) : (
          <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg bg-beige-100 text-charcoal-300">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
        <div className="flex-1 space-y-3">
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {url ? 'Replace Image' : 'Upload Image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
          <input
            className="input-lux text-sm"
            placeholder="Alt text (describes the image for accessibility/SEO)"
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

function VideoField({
  label, url, onUrlChange, folder, toast, hint,
}: {
  label: string;
  url: string;
  onUrlChange: (v: string) => void;
  folder: string;
  toast: ReturnType<typeof useToast>;
  hint?: string;
}) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadHomeVideo(file, folder);
      onUrlChange(uploaded);
      toast.success('Video uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</p>
      {url ? (
        <div className="relative">
          <video src={url} controls muted className="h-40 w-full rounded-lg bg-black object-contain" />
          <button
            type="button"
            onClick={() => onUrlChange('')}
            aria-label="Remove video"
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="flex h-24 items-center justify-center rounded-lg bg-beige-100 text-charcoal-300">
          <VideoIcon className="h-6 w-6" />
        </div>
      )}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {url ? 'Replace Video' : 'Upload Video'}
          <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
        <input
          className="input-lux flex-1 text-sm"
          placeholder="Or paste a hosted video URL (.mp4/.webm)"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
        />
      </div>
      {hint && <p className="mt-2 text-xs text-charcoal-400">{hint}</p>}
    </div>
  );
}

// ============ HERO ============

function HeroTab({ form, update, setForm, toast }: FormProps & { setForm: React.Dispatch<React.SetStateAction<Partial<HomeContentRow>>>; toast: ReturnType<typeof useToast> }) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
      <Field label="Eyebrow Text" hint='Small line above the heading, e.g. "Explore the Wild. Discover Yourself."'>
        <input className="input-lux" value={form.hero_eyebrow ?? ''} onChange={(e) => update('hero_eyebrow', e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Heading Line 1">
          <input className="input-lux" value={form.hero_heading_line1 ?? ''} onChange={(e) => update('hero_heading_line1', e.target.value)} />
        </Field>
        <Field label="Heading Line 2 (highlighted)">
          <input className="input-lux" value={form.hero_heading_line2 ?? ''} onChange={(e) => update('hero_heading_line2', e.target.value)} />
        </Field>
      </div>
      <Field label="Description">
        <textarea className="input-lux min-h-[80px] resize-y" value={form.hero_description ?? ''} onChange={(e) => update('hero_description', e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary Button Text">
          <input className="input-lux" value={form.hero_primary_button_text ?? ''} onChange={(e) => update('hero_primary_button_text', e.target.value)} />
        </Field>
        <Field label="Primary Button Link" hint="A path on this site, e.g. /tours">
          <input className="input-lux" value={form.hero_primary_button_link ?? ''} onChange={(e) => update('hero_primary_button_link', e.target.value)} />
        </Field>
        <Field label="Secondary Button Text">
          <input className="input-lux" value={form.hero_secondary_button_text ?? ''} onChange={(e) => update('hero_secondary_button_text', e.target.value)} />
        </Field>
        <Field label="Secondary Button Link">
          <input className="input-lux" value={form.hero_secondary_button_link ?? ''} onChange={(e) => update('hero_secondary_button_link', e.target.value)} />
        </Field>
      </div>
      <ImageField
        label="Hero Image"
        url={form.hero_image_url ?? ''}
        alt={form.hero_image_alt ?? ''}
        onUrlChange={(v) => setForm((f) => ({ ...f, hero_image_url: v }))}
        onAltChange={(v) => setForm((f) => ({ ...f, hero_image_alt: v }))}
        folder="hero"
        toast={toast}
      />
      <VideoField
        label="Hero Video (optional)"
        url={form.hero_video_url ?? ''}
        onUrlChange={(v) => update('hero_video_url', v)}
        folder="hero"
        toast={toast}
        hint="Upload a file or paste a hosted URL. When set, this plays (muted, looped) in place of the Hero Image above. Leave blank to keep using the image. The Hero Image above is still used as the video's poster frame and as the fallback for visitors with reduced-motion enabled. Keep the file small and compressed (50MB max) for fast page loads."
      />
    </div>
  );
}

// ============ MISSION ============

function MissionTab({ form, update, setForm, toast }: FormProps & { setForm: React.Dispatch<React.SetStateAction<Partial<HomeContentRow>>>; toast: ReturnType<typeof useToast> }) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
      <p className="text-xs text-charcoal-400">This content is not currently displayed on the live site — the Home page now shows the Mission &amp; Vision section from Admin → About Page instead, to avoid showing two mission statements back to back. These fields are kept here in case you want to bring back a narrative mission section with photos later.</p>
      <Field label="Eyebrow Text">
        <input className="input-lux" value={form.mission_eyebrow ?? ''} onChange={(e) => update('mission_eyebrow', e.target.value)} />
      </Field>
      <Field label="Heading">
        <input className="input-lux" value={form.mission_heading ?? ''} onChange={(e) => update('mission_heading', e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className="input-lux min-h-[100px] resize-y" value={form.mission_description ?? ''} onChange={(e) => update('mission_description', e.target.value)} />
      </Field>
      <Field label="Link Text" hint='Links to /about, e.g. "Learn more about us"'>
        <input className="input-lux" value={form.mission_link_text ?? ''} onChange={(e) => update('mission_link_text', e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <ImageField
          label="Image 1"
          url={form.mission_image_1_url ?? ''}
          alt={form.mission_image_1_alt ?? ''}
          onUrlChange={(v) => setForm((f) => ({ ...f, mission_image_1_url: v }))}
          onAltChange={(v) => setForm((f) => ({ ...f, mission_image_1_alt: v }))}
          folder="mission"
          toast={toast}
        />
        <ImageField
          label="Image 2"
          url={form.mission_image_2_url ?? ''}
          alt={form.mission_image_2_alt ?? ''}
          onUrlChange={(v) => setForm((f) => ({ ...f, mission_image_2_url: v }))}
          onAltChange={(v) => setForm((f) => ({ ...f, mission_image_2_alt: v }))}
          folder="mission"
          toast={toast}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Floating Badge Value" hint='e.g. "10+"'>
          <input className="input-lux" value={form.mission_badge_value ?? ''} onChange={(e) => update('mission_badge_value', e.target.value)} />
        </Field>
        <Field label="Floating Badge Label" hint='e.g. "Years of journeys"'>
          <input className="input-lux" value={form.mission_badge_label ?? ''} onChange={(e) => update('mission_badge_label', e.target.value)} />
        </Field>
      </div>
    </div>
  );
}

// ============ TOURS / DESTINATIONS (section heading only) ============

function ToursTab({ form, update }: FormProps) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
      <p className="text-xs text-charcoal-400">This section's heading only — the tours shown are the 3 most recently added active tours, managed in Admin → Tours.</p>
      <Field label="Eyebrow Text">
        <input className="input-lux" value={form.tours_eyebrow ?? ''} onChange={(e) => update('tours_eyebrow', e.target.value)} />
      </Field>
      <Field label="Title">
        <input className="input-lux" value={form.tours_title ?? ''} onChange={(e) => update('tours_title', e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className="input-lux min-h-[70px] resize-y" value={form.tours_description ?? ''} onChange={(e) => update('tours_description', e.target.value)} />
      </Field>
      <Field label="Button Text" hint="Links to /tours">
        <input className="input-lux" value={form.tours_cta_text ?? ''} onChange={(e) => update('tours_cta_text', e.target.value)} />
      </Field>
    </div>
  );
}

function DestinationsTab({ form, update }: FormProps) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
      <p className="text-xs text-charcoal-400">This section's heading only — the destinations shown are managed in Admin → Destinations, and this section is hidden automatically if there are none.</p>
      <Field label="Eyebrow Text">
        <input className="input-lux" value={form.destinations_eyebrow ?? ''} onChange={(e) => update('destinations_eyebrow', e.target.value)} />
      </Field>
      <Field label="Title">
        <input className="input-lux" value={form.destinations_title ?? ''} onChange={(e) => update('destinations_title', e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className="input-lux min-h-[70px] resize-y" value={form.destinations_description ?? ''} onChange={(e) => update('destinations_description', e.target.value)} />
      </Field>
    </div>
  );
}

// ============ TESTIMONIALS (section heading + bg image) ============

function TestimonialsTab({ form, update, setForm, toast }: FormProps & { setForm: React.Dispatch<React.SetStateAction<Partial<HomeContentRow>>>; toast: ReturnType<typeof useToast> }) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
      <p className="text-xs text-charcoal-400">This section now renders on the About page, not Home. This tab controls its heading and background image only — the reviews shown are managed in Admin → Testimonials, and the section is hidden automatically if none are approved.</p>
      <Field label="Eyebrow Text">
        <input className="input-lux" value={form.testimonials_eyebrow ?? ''} onChange={(e) => update('testimonials_eyebrow', e.target.value)} />
      </Field>
      <Field label="Title">
        <input className="input-lux" value={form.testimonials_title ?? ''} onChange={(e) => update('testimonials_title', e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className="input-lux min-h-[70px] resize-y" value={form.testimonials_description ?? ''} onChange={(e) => update('testimonials_description', e.target.value)} />
      </Field>
      <ImageField
        label="Background Image (faint, decorative)"
        url={form.testimonials_bg_image_url ?? ''}
        alt=""
        onUrlChange={(v) => setForm((f) => ({ ...f, testimonials_bg_image_url: v }))}
        onAltChange={() => {}}
        folder="testimonials"
        toast={toast}
      />
    </div>
  );
}

// ============ FINAL CTA ============

function CtaTab({ form, update, setForm, toast }: FormProps & { setForm: React.Dispatch<React.SetStateAction<Partial<HomeContentRow>>>; toast: ReturnType<typeof useToast> }) {
  return (
    <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
      <Field label="Heading">
        <input className="input-lux" value={form.cta_heading ?? ''} onChange={(e) => update('cta_heading', e.target.value)} />
      </Field>
      <Field label="Description">
        <textarea className="input-lux min-h-[70px] resize-y" value={form.cta_description ?? ''} onChange={(e) => update('cta_description', e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary Button Text">
          <input className="input-lux" value={form.cta_primary_button_text ?? ''} onChange={(e) => update('cta_primary_button_text', e.target.value)} />
        </Field>
        <Field label="Primary Button Link">
          <input className="input-lux" value={form.cta_primary_button_link ?? ''} onChange={(e) => update('cta_primary_button_link', e.target.value)} />
        </Field>
        <Field label="Secondary Button Text">
          <input className="input-lux" value={form.cta_secondary_button_text ?? ''} onChange={(e) => update('cta_secondary_button_text', e.target.value)} />
        </Field>
        <Field label="Secondary Button Link">
          <input className="input-lux" value={form.cta_secondary_button_link ?? ''} onChange={(e) => update('cta_secondary_button_link', e.target.value)} />
        </Field>
      </div>
      <ImageField
        label="Background Image"
        url={form.cta_bg_image_url ?? ''}
        alt=""
        onUrlChange={(v) => setForm((f) => ({ ...f, cta_bg_image_url: v }))}
        onAltChange={() => {}}
        folder="cta"
        toast={toast}
      />
    </div>
  );
}

// ============ STATISTICS (CRUD list) ============

function StatsTab() {
  const [items, setItems] = useState<HomeStatRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<HomeStatRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ value: '', suffix: '+', label: '' });
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllHomeStatsAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startAdd = () => { setEditing(null); setForm({ value: '', suffix: '+', label: '' }); setShowAdd(true); };
  const startEdit = (item: HomeStatRow) => {
    setEditing(item);
    setForm({ value: String(item.value), suffix: item.suffix, label: item.label });
    setShowAdd(false);
  };
  const cancel = () => { setEditing(null); setShowAdd(false); };

  const handleSubmit = async () => {
    const value = Number(form.value);
    if (!form.label || Number.isNaN(value)) {
      toast.error('Value and label are required.');
      return;
    }
    try {
      if (editing) {
        await updateHomeStat(editing.id, { value, suffix: form.suffix, label: form.label });
        toast.success('Statistic updated.');
      } else {
        await createHomeStat({ value, suffix: form.suffix, label: form.label, sort_order: items.length });
        toast.success('Statistic added.');
      }
      cancel();
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save statistic.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({ title: 'Delete statistic', message: 'Delete this statistic? This cannot be undone.', confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      await deleteHomeStat(id);
      await load();
      toast.success('Statistic deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleToggleActive = async (item: HomeStatRow) => {
    try {
      await updateHomeStat(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleReorder = async (item: HomeStatRow, dir: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const swap = items[swapIdx];
    try {
      await Promise.all([
        updateHomeStat(item.id, { sort_order: swap.sort_order }),
        updateHomeStat(swap.id, { sort_order: item.sort_order }),
      ]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reorder.');
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
          <Plus className="h-4 w-4" /> Add Statistic
        </button>
      </div>

      {(showAdd || editing) && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">{editing ? 'Edit Statistic' : 'New Statistic'}</h3>
            <button onClick={cancel} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Value"><input className="input-lux" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="10" /></Field>
            <Field label="Suffix"><input className="input-lux" value={form.suffix} onChange={(e) => setForm({ ...form, suffix: e.target.value })} placeholder="+ or %" /></Field>
            <Field label="Label"><input className="input-lux" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Years Experience" /></Field>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={handleSubmit} className="rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">{editing ? 'Save Changes' : 'Add Statistic'}</button>
            <button onClick={cancel} className="rounded-full px-5 py-2 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading statistics…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">Unable to load statistics. {error}</div>
      ) : items.length === 0 ? (
        <EmptyState message="No statistics yet. Add your first one." />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-beige-200">
              <div className="flex-1">
                <p className="font-display text-2xl font-bold text-forest-700">{item.value.toLocaleString()}{item.suffix}</p>
                <p className="text-sm text-charcoal-500">{item.label}</p>
                {!item.is_active && <span className="mt-1 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Hidden</span>}
              </div>
              <div className="flex flex-col gap-1">
                <button onClick={() => handleReorder(item, 'up')} disabled={idx === 0} className="rounded p-1 text-charcoal-400 hover:bg-beige-100 disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button>
                <button onClick={() => handleReorder(item, 'down')} disabled={idx === items.length - 1} className="rounded p-1 text-charcoal-400 hover:bg-beige-100 disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button>
              </div>
              <div className="flex gap-1">
                <button onClick={() => startEdit(item)} className="rounded-lg p-2 text-forest-700 hover:bg-forest-50"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => handleToggleActive(item)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50" title={item.is_active ? 'Hide' : 'Show'}>
                  {item.is_active ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </button>
                <button onClick={() => handleDelete(item.id)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ FEATURES (section heading + CRUD list) ============

function FeaturesTab({
  form, update, onSaveHeading, savingHeading,
}: FormProps & { onSaveHeading: () => void; savingHeading: boolean }) {
  const [items, setItems] = useState<HomeFeatureRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<HomeFeatureRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [itemForm, setItemForm] = useState({ icon: 'Compass', title: '', description: '' });
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllHomeFeaturesAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load features.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startAdd = () => { setEditing(null); setItemForm({ icon: 'Compass', title: '', description: '' }); setShowAdd(true); };
  const startEdit = (item: HomeFeatureRow) => {
    setEditing(item);
    setItemForm({ icon: item.icon, title: item.title, description: item.description });
    setShowAdd(false);
  };
  const cancel = () => { setEditing(null); setShowAdd(false); };

  const handleSubmit = async () => {
    if (!itemForm.title || !itemForm.description) {
      toast.error('Title and description are required.');
      return;
    }
    try {
      if (editing) {
        await updateHomeFeature(editing.id, itemForm);
        toast.success('Feature updated.');
      } else {
        await createHomeFeature({ ...itemForm, sort_order: items.length });
        toast.success('Feature added.');
      }
      cancel();
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save feature.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({ title: 'Delete feature', message: 'Delete this feature card? This cannot be undone.', confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      await deleteHomeFeature(id);
      await load();
      toast.success('Feature deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleToggleActive = async (item: HomeFeatureRow) => {
    try {
      await updateHomeFeature(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleReorder = async (item: HomeFeatureRow, dir: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const swap = items[swapIdx];
    try {
      await Promise.all([
        updateHomeFeature(item.id, { sort_order: swap.sort_order }),
        updateHomeFeature(swap.id, { sort_order: item.sort_order }),
      ]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reorder.');
    }
  };

  return (
    <div>
      <div className="mb-6 space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
        <p className="text-xs text-charcoal-400">This section heading appears on both the Home page and the Why Choose Us page.</p>
        <Field label="Eyebrow Text">
          <input className="input-lux" value={form.features_eyebrow ?? ''} onChange={(e) => update('features_eyebrow', e.target.value)} />
        </Field>
        <Field label="Title">
          <input className="input-lux" value={form.features_title ?? ''} onChange={(e) => update('features_title', e.target.value)} />
        </Field>
        <Field label="Description">
          <textarea className="input-lux min-h-[70px] resize-y" value={form.features_description ?? ''} onChange={(e) => update('features_description', e.target.value)} />
        </Field>
        <Field label="Button Text" hint="Links to /why-choose-us">
          <input className="input-lux" value={form.features_cta_text ?? ''} onChange={(e) => update('features_cta_text', e.target.value)} />
        </Field>
        <button
          onClick={onSaveHeading}
          disabled={savingHeading}
          className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
        >
          {savingHeading ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Section Heading</>}
        </button>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-charcoal-900">Feature Cards</h3>
        <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800">
          <Plus className="h-4 w-4" /> Add Feature
        </button>
      </div>

      {(showAdd || editing) && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">{editing ? 'Edit Feature' : 'New Feature'}</h3>
            <button onClick={cancel} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Icon">
              <select className="input-lux" value={itemForm.icon} onChange={(e) => setItemForm({ ...itemForm, icon: e.target.value })}>
                {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <Field label="Title"><input className="input-lux" value={itemForm.title} onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })} /></Field>
          </div>
          <div className="mt-3">
            <Field label="Description">
              <textarea className="input-lux min-h-[80px] resize-y" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
            </Field>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={handleSubmit} className="rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">{editing ? 'Save Changes' : 'Add Feature'}</button>
            <button onClick={cancel} className="rounded-full px-5 py-2 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading features…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">Unable to load features. {error}</div>
      ) : items.length === 0 ? (
        <EmptyState message="No features yet. Add your first one." />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-forest-50 px-2 py-0.5 text-xs font-semibold text-forest-700">{item.icon}</span>
                    <p className="font-display font-bold text-charcoal-900">{item.title}</p>
                    {!item.is_active && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Hidden</span>}
                  </div>
                  <p className="mt-1.5 text-sm text-charcoal-500 line-clamp-2">{item.description}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => handleReorder(item, 'up')} disabled={idx === 0} className="rounded p-1 text-charcoal-400 hover:bg-beige-100 disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button>
                  <button onClick={() => handleReorder(item, 'down')} disabled={idx === items.length - 1} className="rounded p-1 text-charcoal-400 hover:bg-beige-100 disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => startEdit(item)} className="rounded-lg p-2 text-forest-700 hover:bg-forest-50"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleToggleActive(item)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50" title={item.is_active ? 'Hide' : 'Show'}>
                    {item.is_active ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
