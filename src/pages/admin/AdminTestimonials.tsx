import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Check, X, Star, Search } from 'lucide-react';
import {
  fetchAllTestimonialsAdmin,
  createTestimonial,
  updateTestimonialStatus,
  deleteTestimonial,
} from '@/lib/api/content';
import type { TestimonialRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

export default function AdminTestimonials() {
  const [items, setItems] = useState<TestimonialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', country: '', rating: 5, quote: '', avatar_url: '' });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TestimonialRow['status']>('all');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllTestimonialsAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load testimonials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.country.toLowerCase().includes(q) || t.quote.toLowerCase().includes(q);
    });
  }, [items, search, statusFilter]);

  const handleAdd = async () => {
    if (!form.name || !form.country || !form.quote) {
      toast.error('Name, country, and quote are required.');
      return;
    }
    try {
      await createTestimonial({
        name: form.name,
        country: form.country,
        rating: Number(form.rating),
        quote: form.quote,
        avatar_url: form.avatar_url || null,
      });
      setForm({ name: '', country: '', rating: 5, quote: '', avatar_url: '' });
      setShowAdd(false);
      await load();
      toast.success('Testimonial added.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add review.');
    }
  };

  const handleStatus = async (id: string, status: TestimonialRow['status']) => {
    try {
      await updateTestimonialStatus(id, status);
      setItems((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Delete testimonial',
      message: 'Delete this review? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteTestimonial(id);
      setItems((prev) => prev.filter((t) => t.id !== id));
      toast.success('Testimonial deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const statusColor: Record<string, string> = { pending: 'amber', approved: 'green', rejected: 'red' };

  return (
    <div>
      <PageHeader
        title="Testimonials"
        description="Approve, reject, or delete customer reviews."
        action={
          <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
            <Plus className="h-4 w-4" /> Add Review
          </button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            className="input-lux pl-10"
            placeholder="Search by name, country, or quote…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-lux w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {showAdd && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">Add Testimonial</h3>
            <button onClick={() => setShowAdd(false)} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-lux" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="input-lux" placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            <select className="input-lux" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} stars</option>)}
            </select>
            <input className="input-lux" placeholder="Avatar URL (optional)" value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })} />
          </div>
          <textarea className="input-lux mt-3 min-h-[80px] resize-y" placeholder="Review quote" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} />
          <button onClick={handleAdd} className="mt-3 rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">Add</button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading testimonials…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load testimonials. {error}
        </div>
      ) : items.length === 0 ? (
        <EmptyState message="No testimonials yet." />
      ) : filteredItems.length === 0 ? (
        <EmptyState message="No testimonials match your search or filter." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredItems.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-display font-bold text-charcoal-900">{t.name}</p>
                  <p className="text-xs text-charcoal-500">{t.country}</p>
                </div>
                <Badge color={statusColor[t.status]}>{t.status}</Badge>
              </div>
              <div className="mt-2 flex gap-0.5 text-gold-500">
                {Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-gold-500" />)}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-600">"{t.quote}"</p>
              <div className="mt-4 flex gap-2">
                {t.status !== 'approved' && (
                  <button onClick={() => handleStatus(t.id, 'approved')} className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-100">
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                {t.status !== 'rejected' && (
                  <button onClick={() => handleStatus(t.id, 'rejected')} className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100">
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                )}
                <button onClick={() => handleDelete(t.id)} className="flex items-center gap-1.5 rounded-lg bg-charcoal-50 px-3 py-1.5 text-xs font-semibold text-charcoal-600 hover:bg-charcoal-100">
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
