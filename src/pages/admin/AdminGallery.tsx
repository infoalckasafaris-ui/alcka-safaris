import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Star, Loader2, Upload, X, Search } from 'lucide-react';
import {
  fetchGalleryAdmin,
  addGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
  uploadGalleryImage,
} from '@/lib/api/gallery';
import type { GalleryRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

const categories = ['Wildlife', 'Landscapes', 'Culture', 'Cities', 'Experiences', 'Travelers'];

export default function AdminGallery() {
  const [items, setItems] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newAlt, setNewAlt] = useState('');
  const [newCat, setNewCat] = useState('Landscapes');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchGalleryAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load gallery.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (item.alt_text ?? '').toLowerCase().includes(q);
    });
  }, [items, search, categoryFilter]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const url = await uploadGalleryImage(file);
        await addGalleryImage(url, file.name.replace(/\.[^.]+$/, ''), newCat);
      }
      await load();
      toast.success('Image(s) uploaded.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = async () => {
    if (!newUrl) return;
    try {
      await addGalleryImage(newUrl, newAlt || 'Gallery image', newCat);
      setNewUrl(''); setNewAlt('');
      setShowAdd(false);
      await load();
      toast.success('Image added.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add image.');
    }
  };

  const handleToggleFeatured = async (item: GalleryRow) => {
    try {
      await updateGalleryImage(item.id, { is_featured: !item.is_featured });
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_featured: !i.is_featured } : i)));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Delete image',
      message: 'Delete this image? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteGalleryImage(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success('Image deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleChangeCategory = async (item: GalleryRow, category: string) => {
    try {
      await updateGalleryImage(item.id, { category });
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, category } : i)));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Gallery Management"
        description="Upload, organize, and feature images for your public gallery."
        action={
          <div className="flex gap-2">
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-full bg-forest-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-800">
              <Plus className="h-4 w-4" /> Add URL
            </button>
            <label className="flex cursor-pointer items-center gap-2 rounded-full bg-gold-500 px-4 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Upload
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
          </div>
        }
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            className="input-lux pl-10"
            placeholder="Search by alt text…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-lux w-auto" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {showAdd && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">Add Image by URL</h3>
            <button onClick={() => setShowAdd(false)} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input className="input-lux" placeholder="Image URL" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
            <input className="input-lux" placeholder="Alt text" value={newAlt} onChange={(e) => setNewAlt(e.target.value)} />
            <select className="input-lux" value={newCat} onChange={(e) => setNewCat(e.target.value)}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={handleAddUrl} className="mt-3 rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">Add Image</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading gallery…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load gallery. {error}
        </div>
      ) : items.length === 0 ? (
        <EmptyState message="No images yet. Upload or add by URL to populate your gallery." />
      ) : filteredItems.length === 0 ? (
        <EmptyState message="No images match your search or filter." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredItems.map((item) => (
            <div key={item.id} className="group overflow-hidden rounded-2xl bg-white ring-1 ring-beige-200">
              <div className="relative aspect-square overflow-hidden">
                <img src={item.image_url} alt={item.alt_text ?? ''} className="h-full w-full object-cover" />
                {item.is_featured && (
                  <span className="absolute left-2 top-2 rounded-full bg-gold-500 px-2 py-0.5 text-xs font-semibold text-forest-950">
                    <Star className="mr-1 inline h-3 w-3 fill-forest-950" />Featured
                  </span>
                )}
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-forest-950/70 opacity-0 transition-opacity group-hover:opacity-100">
                  <button onClick={() => handleToggleFeatured(item)} className="rounded-lg bg-white/20 p-2 text-white hover:bg-white/30" title="Toggle featured">
                    <Star className={`h-4 w-4 ${item.is_featured ? 'fill-gold-400 text-gold-400' : ''}`} />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="rounded-lg bg-red-500/80 p-2 text-white hover:bg-red-500" title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <select
                value={item.category}
                onChange={(e) => handleChangeCategory(item, e.target.value)}
                className="w-full border-0 bg-beige-50 px-3 py-2 text-xs font-medium text-charcoal-600 focus:outline-none"
              >
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
