import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Upload, Image as ImageIcon, MapPin, Share2 } from 'lucide-react';
import SharePostModal from './SharePostModal';
import { destinationShareSubject } from '@/lib/shareSubjects';
import {
  fetchAllDestinationsAdmin,
  createDestination,
  updateDestination,
  deleteDestination,
  addDestinationImage,
  deleteDestinationImage,
  uploadDestinationImage,
} from '@/lib/api/destinations';
import { fetchAllToursAdmin } from '@/lib/api/tours';
import type { DestinationWithImages, DestinationRow, TourRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { slugify } from '@/lib/slugify';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';
import { SITE_NAME } from '@/lib/seo';

type EditorState = {
  open: boolean;
  editing: DestinationWithImages | null;
};

export default function AdminDestinations() {
  const [destinations, setDestinations] = useState<DestinationWithImages[]>([]);
  const [tours, setTours] = useState<TourRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState<EditorState>({ open: false, editing: null });
  const [sharing, setSharing] = useState<DestinationWithImages | null>(null);
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [d, t] = await Promise.all([fetchAllDestinationsAdmin(), fetchAllToursAdmin()]);
      setDestinations(d);
      setTours(t);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load destinations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string, name: string) => {
    const ok = await confirmDialog({
      title: 'Delete destination',
      message: `Delete "${name}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDestination(id);
      await load();
      toast.success('Destination deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete destination.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Destination Management"
        description="Create, edit, and manage the destinations shown on the public site."
        action={
          <button
            onClick={() => setEditor({ open: true, editing: null })}
            className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400"
          >
            <Plus className="h-4 w-4" /> Add Destination
          </button>
        }
      />

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading destinations…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load destinations. {error}
        </div>
      ) : destinations.length === 0 ? (
        <EmptyState message="No destinations yet. Click 'Add Destination' to create your first one." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <div key={dest.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
              <div className="relative h-40">
                {dest.images[0] ? (
                  <img src={dest.images[0].image_url} alt={dest.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center bg-beige-100 text-charcoal-300">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                )}
                {!dest.is_active && (
                  <div className="absolute right-3 top-3">
                    <Badge color="red">Inactive</Badge>
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-charcoal-900">{dest.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-500"><MapPin className="h-3 w-3" /> {dest.region}</p>
                <p className="mt-2 line-clamp-2 text-sm text-charcoal-500">{dest.short}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setEditor({ open: true, editing: dest })}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-forest-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setSharing(dest)}
                    className="flex items-center justify-center gap-1 rounded-lg bg-gold-100 px-3 py-2 text-xs font-semibold text-gold-800 transition-colors hover:bg-gold-200"
                    title="Share / create a social or Google post"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </button>
                  <button
                    onClick={() => handleDelete(dest.id, dest.name)}
                    className="flex items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-red-600 transition-colors hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editor.open && (
        <DestinationEditor
          destination={editor.editing}
          tours={tours}
          onClose={() => setEditor({ open: false, editing: null })}
          onSaved={async () => { await load(); setEditor({ open: false, editing: null }); }}
          onEditNew={(d) => setEditor({ open: true, editing: { ...d, images: [] } })}
        />
      )}

      {sharing && <SharePostModal subject={destinationShareSubject(sharing)} onClose={() => setSharing(null)} />}
    </div>
  );
}

// ============ DESTINATION EDITOR MODAL ============

// Attractions/weather are stored as structured jsonb in the database (see
// the migration) but edited here as one-per-line delimited text — a full
// repeatable sub-form for two small structured lists wasn't worth the extra
// complexity for this admin surface. Parsed back into objects on save.
function parseAttractions(text: string): { title: string; detail: string }[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, ...rest] = line.split('|');
      return { title: title.trim(), detail: rest.join('|').trim() };
    });
}

function formatAttractions(items: { title: string; detail: string }[]): string {
  return items.map((a) => `${a.title} | ${a.detail}`).join('\n');
}

function parseWeather(text: string): { season: string; months: string; temp: string; detail: string }[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      return { season: parts[0] ?? '', months: parts[1] ?? '', temp: parts[2] ?? '', detail: parts[3] ?? '' };
    });
}

function formatWeather(items: { season: string; months: string; temp: string; detail: string }[]): string {
  return items.map((w) => `${w.season} | ${w.months} | ${w.temp} | ${w.detail}`).join('\n');
}

function DestinationEditor({
  destination,
  tours,
  onClose,
  onSaved,
  onEditNew,
}: {
  destination: DestinationWithImages | null;
  tours: TourRow[];
  onClose: () => void;
  onSaved: () => void;
  onEditNew: (d: DestinationRow) => void;
}) {
  const isEdit = !!destination;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const [form, setForm] = useState({
    slug: destination?.slug ?? '',
    name: destination?.name ?? '',
    region: destination?.region ?? '',
    short: destination?.short ?? '',
    history: destination?.history ?? '',
    best_time: destination?.best_time ?? '',
    tips: (destination?.tips ?? []).join('\n'),
    attractions: formatAttractions(destination?.attractions ?? []),
    weather: formatWeather(destination?.weather ?? []),
    featured_tour_id: destination?.featured_tour_id ?? '',
    is_active: destination?.is_active ?? true,
    sort_order: destination?.sort_order ?? 0,
    seo_title: destination?.seo_title ?? '',
    seo_description: destination?.seo_description ?? '',
  });

  const [images, setImages] = useState<DestinationWithImages['images']>(destination?.images ?? []);

  const update = (field: string, value: string | number | boolean) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const slug = form.slug || slugify(form.name) || 'destination';
      for (const file of Array.from(files)) {
        const url = await uploadDestinationImage(file, slug);
        const newImg = await addDestinationImage(destination!.id, url, `${form.name} image`, images.length);
        setImages((prev) => [...prev, newImg]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteImage = async (imgId: string) => {
    const ok = await confirmDialog({
      title: 'Delete image',
      message: 'Remove this image from the destination?',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDestinationImage(imgId);
      setImages((prev) => prev.filter((i) => i.id !== imgId));
      toast.success('Image removed.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete image.');
    }
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const slug = form.slug || slugify(form.name);
      if (!slug || !form.name) {
        setError('Name and slug are required.');
        setSaving(false);
        return;
      }
      const payload = {
        slug,
        name: form.name,
        region: form.region,
        short: form.short,
        history: form.history,
        best_time: form.best_time,
        tips: form.tips.split('\n').map((s) => s.trim()).filter(Boolean),
        attractions: parseAttractions(form.attractions),
        weather: parseWeather(form.weather),
        featured_tour_id: form.featured_tour_id || null,
        is_active: form.is_active,
        sort_order: Number(form.sort_order),
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      };

      if (isEdit && destination) {
        await updateDestination(destination.id, payload);
        toast.success('Destination updated.');
      } else {
        const created = await createDestination(payload);
        toast.success('Destination created. You can now upload gallery images.');
        onEditNew(created);
        setSaving(false);
        return;
      }
      await onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save destination.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-forest-950/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="my-8 w-full max-w-2xl rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-charcoal-900">{isEdit ? 'Edit Destination' : 'Add New Destination'}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100"><X className="h-5 w-5" /></button>
        </div>

        {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</p>}

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <input className="input-lux" value={form.name} onChange={(e) => { update('name', e.target.value); if (!isEdit) update('slug', slugify(e.target.value)); }} placeholder="Kigali" />
            </Field>
            <Field label="Slug">
              <input className="input-lux" value={form.slug} onChange={(e) => update('slug', e.target.value)} placeholder="kigali" />
            </Field>
          </div>

          <Field label="Region">
            <input className="input-lux" value={form.region} onChange={(e) => update('region', e.target.value)} placeholder="Central Rwanda" />
          </Field>

          <Field label="Short description">
            <textarea className="input-lux min-h-[70px] resize-y" value={form.short} onChange={(e) => update('short', e.target.value)} placeholder="One or two sentences shown on cards" />
          </Field>

          <Field label="History">
            <textarea className="input-lux min-h-[100px] resize-y" value={form.history} onChange={(e) => update('history', e.target.value)} placeholder="Full history/background copy" />
          </Field>

          <Field label="Best time to visit">
            <input className="input-lux" value={form.best_time} onChange={(e) => update('best_time', e.target.value)} placeholder="June to September for..." />
          </Field>

          <Field label="Attractions (one per line: Title | Detail)">
            <textarea className="input-lux min-h-[90px] resize-y" value={form.attractions} onChange={(e) => update('attractions', e.target.value)} placeholder="Kigali Genocide Memorial | A moving tribute and educational center..." />
          </Field>

          <Field label="Weather (one per line: Season | Months | Temp | Detail)">
            <textarea className="input-lux min-h-[90px] resize-y" value={form.weather} onChange={(e) => update('weather', e.target.value)} placeholder="Dry Season | Jun–Sep | 16–27°C | Sunny skies, ideal for walking tours." />
          </Field>

          <Field label="Travel tips (one per line)">
            <textarea className="input-lux min-h-[80px] resize-y" value={form.tips} onChange={(e) => update('tips', e.target.value)} placeholder="Carry small Rwandan francs for market purchases." />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Featured tour">
              <select className="input-lux" value={form.featured_tour_id} onChange={(e) => update('featured_tour_id', e.target.value)}>
                <option value="">None</option>
                {tours.map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </Field>
            <Field label="Display order">
              <input className="input-lux" type="number" value={form.sort_order} onChange={(e) => update('sort_order', e.target.value)} />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm text-charcoal-700">
            <input type="checkbox" checked={form.is_active} onChange={(e) => update('is_active', e.target.checked)} className="h-4 w-4 accent-forest-700" />
            Active (visible on site)
          </label>

          {/* Images section (only when editing an existing destination) */}
          {isEdit && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Gallery Images (first image is used as the cover)</p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {images.map((img) => (
                  <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg ring-1 ring-beige-200">
                    <img src={img.image_url} alt={img.alt_text ?? ''} className="h-full w-full object-cover" />
                    <button
                      onClick={() => handleDeleteImage(img.id)}
                      className="absolute inset-0 flex items-center justify-center bg-red-500/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}
                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-beige-300 text-charcoal-400 transition-colors hover:border-gold-400 hover:text-gold-600">
                  {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Upload className="h-5 w-5" /><span className="text-xs">Upload</span></>}
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
              </div>
            </div>
          )}

          {!isEdit && (
            <p className="rounded-xl bg-gold-50 px-4 py-3 text-xs text-gold-700 ring-1 ring-gold-200">
              Save the destination first, then you'll be able to upload gallery images.
            </p>
          )}

          <div className="border-t border-beige-200 pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">SEO (optional)</p>
            <div className="space-y-4">
              <Field label="SEO Title">
                <input
                  className="input-lux"
                  value={form.seo_title}
                  onChange={(e) => update('seo_title', e.target.value)}
                  placeholder={form.name || 'Overrides the page title shown in search results'}
                  maxLength={70}
                />
              </Field>
              <Field label="SEO Description">
                <textarea
                  className="input-lux min-h-[70px] resize-y"
                  value={form.seo_description}
                  onChange={(e) => update('seo_description', e.target.value)}
                  placeholder="Overrides the meta description shown in search results"
                  maxLength={160}
                />
              </Field>
              <p className="text-xs text-charcoal-400">Leave blank to use the short description automatically. "{SITE_NAME}" is added automatically — no need to type it.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-full px-6 py-2.5 text-sm font-semibold text-charcoal-600 transition-colors hover:bg-beige-100">Cancel</button>
          <button onClick={save} disabled={saving} className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400 disabled:opacity-60">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : 'Save Destination'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</span>
      {children}
    </label>
  );
}
