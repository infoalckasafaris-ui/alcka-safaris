import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Star, Loader2, Upload, Image as ImageIcon, Copy, GripVertical, Share2 } from 'lucide-react';
import SharePostModal from './SharePostModal';
import { tourShareSubject } from '@/lib/shareSubjects';
import { formatUsd, resolveTourPrice } from '@/lib/price';
import {
  fetchAllToursAdmin,
  createTour,
  updateTour,
  deleteTour,
  addTourImage,
  deleteTourImage,
  uploadTourImage,
  addTourItineraryDay,
  updateTourItineraryDay,
  deleteTourItineraryDay,
} from '@/lib/api/tours';
import type { TourWithImages, TourRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { slugify } from '@/lib/slugify';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';
import { SITE_NAME } from '@/lib/seo';

type EditorState = {
  open: boolean;
  editing: TourWithImages | null;
};

export default function AdminTours() {
  const [tours, setTours] = useState<TourWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState<EditorState>({ open: false, editing: null });
  const [sharing, setSharing] = useState<TourWithImages | null>(null);
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setTours(await fetchAllToursAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tours.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirmDialog({
      title: 'Delete tour',
      message: `Delete "${title}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteTour(id);
      await load();
      toast.success('Tour deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete tour.');
    }
  };

  const handleDuplicate = async (tour: TourWithImages) => {
    try {
      const baseSlug = `${tour.slug}-copy`;
      let slug = baseSlug;
      let n = 2;
      const existing = new Set(tours.map((t) => t.slug));
      while (existing.has(slug)) { slug = `${baseSlug}-${n}`; n += 1; }
      const copy = await createTour({
        slug,
        title: `${tour.title} (Copy)`,
        tagline: tour.tagline,
        description: tour.description,
        duration_label: tour.duration_label,
        duration_days: tour.duration_days,
        difficulty: tour.difficulty,
        best_for: tour.best_for,
        highlights: tour.highlights,
        includes: tour.includes,
        excludes: tour.excludes,
        not_suitable_for: tour.not_suitable_for,
        languages: tour.languages,
        pickup_info: tour.pickup_info,
        cancellation_info: tour.cancellation_info,
        max_travelers: tour.max_travelers,
        price_from: tour.price_from,
        sale_price: tour.sale_price,
        show_price: tour.show_price,
        what_to_pack: tour.what_to_pack,
        best_time: tour.best_time,
        featured: false,
        is_active: false,
        seo_title: tour.seo_title,
        seo_description: tour.seo_description,
      });
      for (const [i, d] of tour.itinerary.entries()) {
        await addTourItineraryDay(copy.id, d.day_number, d.title, d.description, i, {
          subtitle: d.subtitle,
          highlights: d.highlights ?? [],
          overnight: d.overnight,
        });
      }
      await load();
      toast.success('Tour duplicated. The copy is inactive until you review and publish it.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to duplicate tour.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Tour Management"
        description="Create, edit, and manage your tour packages."
        action={
          <button
            onClick={() => setEditor({ open: true, editing: null })}
            className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400"
          >
            <Plus className="h-4 w-4" /> Add Tour
          </button>
        }
      />

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading tours…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load tours. {error}
        </div>
      ) : tours.length === 0 ? (
        <EmptyState message="No tours yet. Click 'Add Tour' to create your first one." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tours.map((tour) => (
            <div key={tour.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
              <div className="relative h-40">
                {tour.images[0] ? (
                  <img src={tour.images[0].image_url} alt={tour.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center bg-beige-100 text-charcoal-300">
                    <ImageIcon className="h-8 w-8" />
                  </div>
                )}
                <div className="absolute right-3 top-3 flex gap-2">
                  {tour.featured && <Badge color="gold"><Star className="mr-1 inline h-3 w-3 fill-gold-600" />Featured</Badge>}
                  {!tour.is_active && <Badge color="red">Inactive</Badge>}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-charcoal-900">{tour.title}</h3>
                <p className="mt-1 text-xs text-charcoal-500">{tour.duration_label} · {tour.difficulty}</p>
                <AdminPriceLine tour={tour} />
                <p className="mt-2 line-clamp-2 text-sm text-charcoal-500">{tour.tagline}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setEditor({ open: true, editing: tour })}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-forest-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-forest-800"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setSharing(tour)}
                    className="flex items-center justify-center gap-1 rounded-lg bg-gold-100 px-3 py-2 text-xs font-semibold text-gold-800 transition-colors hover:bg-gold-200"
                    title="Share / create a social or Google post"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </button>
                  <button
                    onClick={() => handleDuplicate(tour)}
                    className="flex items-center justify-center rounded-lg bg-beige-100 px-3 py-2 text-charcoal-600 transition-colors hover:bg-beige-200"
                    title="Duplicate tour"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(tour.id, tour.title)}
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
        <TourEditor
          tour={editor.editing}
          onClose={() => setEditor({ open: false, editing: null })}
          onSaved={async () => { await load(); setEditor({ open: false, editing: null }); }}
          onEditNew={(t) => setEditor({ open: true, editing: { ...t, images: [], itinerary: [] } })}
        />
      )}

      {sharing && <SharePostModal subject={tourShareSubject(sharing)} onClose={() => setSharing(null)} />}
    </div>
  );
}

// ============ TOUR EDITOR MODAL ============

function TourEditor({ tour, onClose, onSaved, onEditNew }: { tour: TourWithImages | null; onClose: () => void; onSaved: () => void; onEditNew: (t: TourRow) => void }) {
  const isEdit = !!tour;
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const [form, setForm] = useState({
    slug: tour?.slug ?? '',
    title: tour?.title ?? '',
    tagline: tour?.tagline ?? '',
    description: tour?.description ?? '',
    duration_label: tour?.duration_label ?? '',
    duration_days: tour?.duration_days ?? 1,
    difficulty: tour?.difficulty ?? 'Easy',
    best_for: tour?.best_for ?? '',
    highlights: (tour?.highlights ?? []).join('\n'),
    includes: (tour?.includes ?? []).join('\n'),
    excludes: (tour?.excludes ?? []).join('\n'),
    not_suitable_for: (tour?.not_suitable_for ?? []).join('\n'),
    languages: tour?.languages ?? '',
    pickup_info: tour?.pickup_info ?? '',
    cancellation_info: tour?.cancellation_info ?? '',
    max_travelers: tour?.max_travelers ?? 12,
    price_from: tour?.price_from ? String(tour.price_from) : '',
    sale_price: tour?.sale_price ? String(tour.sale_price) : '',
    show_price: tour?.show_price ?? false,
    what_to_pack: (tour?.what_to_pack ?? []).join('\n'),
    best_time: tour?.best_time ?? '',
    featured: tour?.featured ?? false,
    is_active: tour?.is_active ?? true,
    seo_title: tour?.seo_title ?? '',
    seo_description: tour?.seo_description ?? '',
  });

  const [images, setImages] = useState<TourWithImages['images']>(tour?.images ?? []);

  // Itinerary days are edited locally and synced to the DB when "Save
  // Tour" is clicked (add/update/delete), rather than per-row immediate
  // writes like images — day text is the kind of thing an admin wants to
  // draft across several fields before committing, not fire off per
  // keystroke.
  type ItineraryDraft = {
    id: string;
    isNew: boolean;
    day_number: number;
    title: string;
    subtitle: string;
    description: string;
    highlights: string; // one per line
    overnight: string;
  };
  const [itineraryDays, setItineraryDays] = useState<ItineraryDraft[]>(
    (tour?.itinerary ?? []).map((d) => ({
      id: d.id,
      isNew: false,
      day_number: d.day_number,
      title: d.title,
      subtitle: d.subtitle ?? '',
      description: d.description,
      highlights: (d.highlights ?? []).join('\n'),
      overnight: d.overnight ?? '',
    }))
  );
  const [deletedItineraryIds, setDeletedItineraryIds] = useState<string[]>([]);

  const addItineraryDay = () => {
    setItineraryDays((days) => [
      ...days,
      {
        id: `temp-${crypto.randomUUID()}`,
        isNew: true,
        day_number: days.length + 1,
        title: '',
        subtitle: '',
        description: '',
        highlights: '',
        overnight: '',
      },
    ]);
  };

  const updateItineraryDay = (id: string, field: keyof Omit<ItineraryDraft, 'id' | 'isNew'>, value: string | number) => {
    setItineraryDays((days) => days.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  };

  const removeItineraryDay = (id: string, isNew: boolean) => {
    setItineraryDays((days) => days.filter((d) => d.id !== id));
    if (!isNew) setDeletedItineraryIds((ids) => [...ids, id]);
  };

  const syncItinerary = async (tourId: string) => {
    for (const id of deletedItineraryIds) {
      await deleteTourItineraryDay(id);
    }
    for (const [index, day] of itineraryDays.entries()) {
      if (!day.title.trim() || !day.description.trim()) continue;
      const extras = {
        subtitle: day.subtitle.trim() || null,
        highlights: day.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
        overnight: day.overnight.trim() || null,
      };
      if (day.isNew) {
        await addTourItineraryDay(tourId, day.day_number, day.title, day.description, index, extras);
      } else {
        await updateTourItineraryDay(day.id, {
          day_number: day.day_number,
          title: day.title,
          description: day.description,
          sort_order: index,
          ...extras,
        });
      }
    }
  };

  const update = (field: string, value: string | number | boolean) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const slug = form.slug || slugify(form.title) || 'tour';
      for (const file of Array.from(files)) {
        const url = await uploadTourImage(file, slug);
        const newImg = await addTourImage(tour!.id, url, `${form.title} image`, images.length);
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
      message: 'Remove this image from the tour?',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteTourImage(imgId);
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
      const slug = form.slug || slugify(form.title);
      if (!slug || !form.title) {
        setError('Title and slug are required.');
        setSaving(false);
        return;
      }
      const priceFrom = form.price_from.trim() === '' ? 0 : Number(form.price_from);
      const salePrice = form.sale_price.trim() === '' ? null : Number(form.sale_price);
      if (Number.isNaN(priceFrom) || priceFrom < 0 || (salePrice != null && (Number.isNaN(salePrice) || salePrice < 0))) {
        setError('Prices must be positive numbers (no $ sign or commas).');
        setSaving(false);
        return;
      }
      if (salePrice != null && salePrice >= priceFrom) {
        setError('Sale price must be lower than the regular price (or leave it empty).');
        setSaving(false);
        return;
      }
      if (form.show_price && !(priceFrom > 0)) {
        setError('Enter a price, or untick "Show price on website".');
        setSaving(false);
        return;
      }
      const payload = {
        slug,
        title: form.title,
        tagline: form.tagline,
        description: form.description,
        duration_label: form.duration_label,
        duration_days: Number(form.duration_days),
        difficulty: form.difficulty,
        best_for: form.best_for,
        highlights: form.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
        includes: form.includes.split('\n').map((s) => s.trim()).filter(Boolean),
        excludes: form.excludes.split('\n').map((s) => s.trim()).filter(Boolean),
        not_suitable_for: form.not_suitable_for.split('\n').map((s) => s.trim()).filter(Boolean),
        languages: form.languages.trim() || null,
        pickup_info: form.pickup_info.trim() || null,
        cancellation_info: form.cancellation_info.trim() || null,
        max_travelers: Number(form.max_travelers),
        price_from: priceFrom,
        sale_price: salePrice,
        show_price: form.show_price,
        what_to_pack: form.what_to_pack.split('\n').map((s) => s.trim()).filter(Boolean),
        best_time: form.best_time.trim() || null,
        featured: form.featured,
        is_active: form.is_active,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      };

      if (isEdit && tour) {
        await updateTour(tour.id, payload);
        await syncItinerary(tour.id);
        toast.success('Tour updated.');
      } else {
        const created = await createTour(payload);
        toast.success('Tour created. You can now upload images.');
        onEditNew(created);
        setSaving(false);
        return;
      }
      await onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save tour.');
    } finally {
      setSaving(false);
    }
  };

  // We need setEditor accessible from save() for the new-tour case
  // Re-declare with a prop pattern instead
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-forest-950/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="my-8 w-full max-w-2xl rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-charcoal-900">{isEdit ? 'Edit Tour' : 'Add New Tour'}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100"><X className="h-5 w-5" /></button>
        </div>

        {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{error}</p>}

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input className="input-lux" value={form.title} onChange={(e) => { update('title', e.target.value); if (!isEdit) update('slug', slugify(e.target.value)); }} placeholder="Gorilla Trekking Experience" />
            </Field>
            <Field label="Slug">
              <input className="input-lux" value={form.slug} onChange={(e) => update('slug', e.target.value)} placeholder="gorilla-trekking-experience" />
            </Field>
          </div>

          <Field label="Tagline">
            <input className="input-lux" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} placeholder="Short one-line description" />
          </Field>

          <Field label="Description">
            <textarea className="input-lux min-h-[100px] resize-y" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Full tour description" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Duration Label">
              <input className="input-lux" value={form.duration_label} onChange={(e) => update('duration_label', e.target.value)} placeholder="2 Days" />
            </Field>
            <Field label="Duration (days)">
              <input className="input-lux" type="number" min={1} value={form.duration_days} onChange={(e) => update('duration_days', e.target.value)} />
            </Field>
          </div>

          <div className="rounded-2xl bg-gold-50 p-4 ring-1 ring-gold-200">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gold-800">Price (USD, per person)</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Regular price ($)">
                <input className="input-lux" type="number" min={0} step="any" inputMode="decimal" value={form.price_from} onChange={(e) => update('price_from', e.target.value)} placeholder="1745" />
              </Field>
              <Field label="Sale price ($, optional)">
                <input className="input-lux" type="number" min={0} step="any" inputMode="decimal" value={form.sale_price} onChange={(e) => update('sale_price', e.target.value)} placeholder="Leave empty if not on sale" />
              </Field>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm text-charcoal-700">
              <input type="checkbox" checked={form.show_price} onChange={(e) => update('show_price', e.target.checked)} className="h-4 w-4 accent-forest-700" />
              Show price on website
            </label>
            <p className="mt-1 text-xs text-charcoal-500">
              {(() => {
                const preview = resolveTourPrice(Number(form.price_from) || 0, form.sale_price ? Number(form.sale_price) : null, form.show_price);
                if (!preview) return 'Visitors will see "Price on request".';
                return preview.onSale
                  ? `Visitors will see a Sale! badge: ${formatUsd(preview.original!)} crossed out, now ${formatUsd(preview.current)}.`
                  : `Visitors will see ${formatUsd(preview.current)}.`;
              })()}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Difficulty">
              <select className="input-lux" value={form.difficulty} onChange={(e) => update('difficulty', e.target.value)}>
                <option>Easy</option><option>Moderate</option><option>Challenging</option>
              </select>
            </Field>
            <Field label="Best For">
              <input className="input-lux" value={form.best_for} onChange={(e) => update('best_for', e.target.value)} placeholder="Wildlife lovers" />
            </Field>
            <Field label="Max Travelers">
              <input className="input-lux" type="number" min={1} value={form.max_travelers} onChange={(e) => update('max_travelers', e.target.value)} />
            </Field>
          </div>

          <Field label="Highlights (one per line)">
            <textarea className="input-lux min-h-[80px] resize-y" value={form.highlights} onChange={(e) => update('highlights', e.target.value)} placeholder="Spend one hour with gorillas&#10;Luxury eco-lodge stay" />
          </Field>

          <Field label="Includes (one per line)">
            <textarea className="input-lux min-h-[80px] resize-y" value={form.includes} onChange={(e) => update('includes', e.target.value)} placeholder="Luxury accommodation&#10;Professional guide" />
          </Field>

          <Field label="Not Included (one per line)">
            <textarea className="input-lux min-h-[80px] resize-y" value={form.excludes} onChange={(e) => update('excludes', e.target.value)} placeholder="Flights&#10;Drinks&#10;Visa fees" />
          </Field>

          <Field label="Not Suitable For (one per line)">
            <textarea className="input-lux min-h-[70px] resize-y" value={form.not_suitable_for} onChange={(e) => update('not_suitable_for', e.target.value)} placeholder="Children under 15 years&#10;Pregnant women" />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Languages (optional)">
              <input className="input-lux" value={form.languages} onChange={(e) => update('languages', e.target.value)} placeholder="English, French" />
            </Field>
            <Field label="Pickup Info (optional)">
              <input className="input-lux" value={form.pickup_info} onChange={(e) => update('pickup_info', e.target.value)} placeholder="Hotel pickup in Kigali included" />
            </Field>
          </div>
          <Field label="Cancellation Info (optional)">
            <input className="input-lux" value={form.cancellation_info} onChange={(e) => update('cancellation_info', e.target.value)} placeholder="Free cancellation up to 7 days before" />
          </Field>

          <Field label="What to Pack (one per line, optional)">
            <textarea className="input-lux min-h-[80px] resize-y" value={form.what_to_pack} onChange={(e) => update('what_to_pack', e.target.value)} placeholder="Hiking boots&#10;Rain jacket&#10;Insect repellent" />
          </Field>

          <Field label="Best Time to Visit (optional)">
            <textarea className="input-lux min-h-[70px] resize-y" value={form.best_time} onChange={(e) => update('best_time', e.target.value)} placeholder="June to September and December to February are the dry seasons…" />
          </Field>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-charcoal-700">
              <input type="checkbox" checked={form.featured} onChange={(e) => update('featured', e.target.checked)} className="h-4 w-4 accent-gold-500" />
              Featured tour
            </label>
            <label className="flex items-center gap-2 text-sm text-charcoal-700">
              <input type="checkbox" checked={form.is_active} onChange={(e) => update('is_active', e.target.checked)} className="h-4 w-4 accent-forest-700" />
              Active (visible on site)
            </label>
          </div>

          {/* Images section (only when editing an existing tour) */}
          {isEdit && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Tour Images</p>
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
              Save the tour first, then you'll be able to upload images and add an itinerary.
            </p>
          )}

          {/* Itinerary (only when editing an existing tour) */}
          {isEdit && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Itinerary</p>
                <button
                  type="button"
                  onClick={addItineraryDay}
                  className="flex items-center gap-1 rounded-full bg-beige-100 px-3 py-1.5 text-xs font-semibold text-charcoal-600 hover:bg-beige-200"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Day
                </button>
              </div>
              {itineraryDays.length === 0 ? (
                <p className="text-xs text-charcoal-400">No itinerary yet — click "Add Day" to add one.</p>
              ) : (
                <div className="space-y-3">
                  {itineraryDays.map((day) => (
                    <div key={day.id} className="rounded-xl bg-beige-50 p-4 ring-1 ring-beige-200">
                      <div className="flex items-start gap-3">
                        <GripVertical className="mt-2.5 h-4 w-4 shrink-0 text-charcoal-300" />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-charcoal-500">Day</span>
                            <input
                              type="number"
                              min={1}
                              className="input-lux w-20 text-sm"
                              value={day.day_number}
                              onChange={(e) => updateItineraryDay(day.id, 'day_number', Number(e.target.value))}
                            />
                            <input
                              className="input-lux flex-1 text-sm"
                              placeholder="Day title, e.g. Kigali to Rubavu – Cyimbiri"
                              value={day.title}
                              onChange={(e) => updateItineraryDay(day.id, 'title', e.target.value)}
                            />
                          </div>
                          <input
                            className="input-lux text-sm"
                            placeholder="Subtitle (optional), e.g. Begin Your Congo Nile Trail Adventure"
                            value={day.subtitle}
                            onChange={(e) => updateItineraryDay(day.id, 'subtitle', e.target.value)}
                          />
                          <textarea
                            className="input-lux min-h-[90px] resize-y text-sm"
                            placeholder="What happens this day (leave an empty line between paragraphs)"
                            value={day.description}
                            onChange={(e) => updateItineraryDay(day.id, 'description', e.target.value)}
                          />
                          <textarea
                            className="input-lux min-h-[60px] resize-y text-sm"
                            placeholder="Highlights of the day (optional, one per line)"
                            value={day.highlights}
                            onChange={(e) => updateItineraryDay(day.id, 'highlights', e.target.value)}
                          />
                          <input
                            className="input-lux text-sm"
                            placeholder="Overnight (optional), e.g. Lake Kivu Serena Hotel — or End of tour"
                            value={day.overnight}
                            onChange={(e) => updateItineraryDay(day.id, 'overnight', e.target.value)}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItineraryDay(day.id, day.isNew)}
                          className="shrink-0 rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p className="mt-2 text-xs text-charcoal-400">Each day needs a title and a description. Changes here are saved when you click "Save Tour" below.</p>
            </div>
          )}

          <div className="border-t border-beige-200 pt-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">SEO (optional)</p>
            <div className="space-y-4">
              <Field label="SEO Title">
                <input
                  className="input-lux"
                  value={form.seo_title}
                  onChange={(e) => update('seo_title', e.target.value)}
                  placeholder={form.title || 'Overrides the page title shown in search results'}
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
              <p className="text-xs text-charcoal-400">Leave blank to use the tagline automatically. "{SITE_NAME}" is added automatically — no need to type it.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-full px-6 py-2.5 text-sm font-semibold text-charcoal-600 transition-colors hover:bg-beige-100">Cancel</button>
          <button onClick={save} disabled={saving} className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400 disabled:opacity-60">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : 'Save Tour'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AdminPriceLine({ tour }: { tour: TourWithImages }) {
  const price = resolveTourPrice(tour.price_from, tour.sale_price, tour.show_price);
  if (!price) {
    return (
      <p className="mt-1 text-xs font-semibold text-charcoal-400">
        {tour.price_from > 0 ? `${formatUsd(tour.price_from)} · hidden (Price on request)` : 'No price · Price on request'}
      </p>
    );
  }
  return (
    <p className="mt-1 text-sm font-bold text-forest-700">
      {price.original != null && <span className="mr-1.5 text-xs font-normal text-charcoal-400 line-through">{formatUsd(price.original)}</span>}
      {formatUsd(price.current)}
      {price.onSale && <span className="ml-1.5 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] text-forest-950">Sale</span>}
    </p>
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

