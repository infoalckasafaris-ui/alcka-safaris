import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2, Eye, X, Save, Loader2, Mail } from 'lucide-react';
import { fetchBookingsAdmin, updateBookingStatus, deleteBooking } from '@/lib/api/bookings';
import { fetchAllEmailTemplatesAdmin, updateEmailTemplate } from '@/lib/api/emailTemplates';
import type { BookingRow, EmailTemplateRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

const TEMPLATE_INFO: Record<string, { title: string; description: string; placeholders: string[] }> = {
  booking_admin_notification: {
    title: 'New Booking — Notify Me',
    description: 'Sent to your Settings email the moment a customer submits a booking.',
    placeholders: ['customer_name', 'email', 'phone', 'country', 'tour', 'arrival_date', 'departure_date', 'travelers', 'budget_range', 'special_requests', 'reference', 'submitted_at', 'company_name'],
  },
  booking_received: {
    title: 'Booking Received (to customer)',
    description: 'Sent to the customer immediately after they submit a booking request.',
    placeholders: ['customer_name', 'first_name', 'tour', 'arrival_date', 'travelers', 'reference', 'company_name'],
  },
  booking_confirmed: {
    title: 'Booking Confirmed (to customer)',
    description: 'Sent to the customer when you change their booking status to "Confirmed".',
    placeholders: ['customer_name', 'first_name', 'tour', 'reference', 'company_name'],
  },
  booking_cancelled: {
    title: 'Booking Cancelled (to customer)',
    description: 'Sent to the customer when you change their booking status to "Cancelled".',
    placeholders: ['customer_name', 'first_name', 'tour', 'reference', 'company_name'],
  },
  booking_completed: {
    title: 'Booking Completed (to customer)',
    description: 'Sent to the customer when you change their booking status to "Completed".',
    placeholders: ['customer_name', 'first_name', 'tour', 'reference', 'company_name'],
  },
};

const statusColors: Record<string, string> = {
  pending: 'amber',
  confirmed: 'green',
  cancelled: 'red',
  completed: 'blue',
};

export default function AdminBookings() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewing, setViewing] = useState<BookingRow | null>(null);
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBookings(await fetchBookingsAdmin({ status: statusFilter, search }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => { load(); }, [load]);

  const handleStatus = async (id: string, status: BookingRow['status']) => {
    try {
      await updateBookingStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      if (viewing?.id === id) setViewing((v) => v ? { ...v, status } : null);
      toast.success('Booking status updated.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update booking.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Delete booking',
      message: 'Delete this booking? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setViewing(null);
      toast.success('Booking deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete booking.');
    }
  };

  return (
    <div>
      <PageHeader title="Bookings" description="View, search, and manage all booking inquiries." />

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            className="input-lux pl-10"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-lux w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading bookings…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load bookings. {error}
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState message="No bookings found. Try adjusting your filters." />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
          <table className="w-full text-left text-sm">
            <thead className="bg-beige-50 text-xs uppercase tracking-wide text-charcoal-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Tour</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Travelers</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-beige-50/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-charcoal-800">{b.full_name}</p>
                    <p className="text-xs text-charcoal-500">{b.email}</p>
                  </td>
                  <td className="px-4 py-3 text-charcoal-600">{b.preferred_tour ?? 'Custom'}</td>
                  <td className="px-4 py-3 text-xs text-charcoal-500">
                    {b.arrival_date ?? '—'} → {b.departure_date ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-charcoal-600">{b.adults + b.children}</td>
                  <td className="px-4 py-3"><Badge color={statusColors[b.status]}>{b.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setViewing(b)} className="rounded-lg p-2 text-forest-700 hover:bg-forest-50" aria-label="View"><Eye className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(b.id)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail modal */}
      {viewing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950/80 p-4 backdrop-blur-sm" onClick={() => setViewing(null)}>
          <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-charcoal-900">Booking Details</h2>
              <button onClick={() => setViewing(null)} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100"><X className="h-5 w-5" /></button>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ['Name', viewing.full_name],
                ['Email', viewing.email],
                ['Phone', viewing.phone ?? '—'],
                ['Country', viewing.country ?? '—'],
                ['Tour', viewing.preferred_tour ?? 'Custom'],
                ['Arrival', viewing.arrival_date ?? '—'],
                ['Departure', viewing.departure_date ?? '—'],
                ['Adults', String(viewing.adults)],
                ['Children', String(viewing.children)],
                ['Budget', viewing.budget_range ?? '—'],
                ['Accommodation', viewing.accommodation ?? '—'],
                ['Transport', viewing.transportation ?? '—'],
                ['Special Requests', viewing.special_requests ?? '—'],
                ['Submitted', new Date(viewing.created_at).toLocaleString()],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-beige-100 pb-2">
                  <dt className="font-medium text-charcoal-500">{label}</dt>
                  <dd className="text-right font-semibold text-charcoal-800">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {(['pending', 'confirmed', 'cancelled', 'completed'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatus(viewing.id, s)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                      viewing.status === s ? 'bg-forest-700 text-white' : 'bg-beige-100 text-charcoal-600 hover:bg-beige-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10">
        <h2 className="mb-1 font-display text-lg font-bold text-charcoal-900">Email Templates</h2>
        <p className="mb-4 text-sm text-charcoal-500">
          Control exactly what these emails say. Use <code className="rounded bg-beige-100 px-1 py-0.5 text-xs">{'{{placeholder}}'}</code> tokens — they're filled in automatically for each booking.
        </p>
        <EmailTemplatesManager />
      </div>
    </div>
  );
}

function EmailTemplatesManager() {
  const [items, setItems] = useState<EmailTemplateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAllEmailTemplatesAdmin();
      setItems(data);
      setDrafts(Object.fromEntries(data.map((t) => [t.key, { subject: t.subject, body: t.body }])));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load email templates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (key: string) => {
    const draft = drafts[key];
    if (!draft?.subject || !draft?.body) {
      toast.error('Subject and body are required.');
      return;
    }
    setSaving(key);
    try {
      await updateEmailTemplate(key, draft);
      toast.success('Email template saved.');
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save template.');
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <div className="py-10 text-center text-charcoal-400">Loading email templates…</div>;
  if (error) return <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">Unable to load email templates. {error}</div>;

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const info = TEMPLATE_INFO[item.key];
        const isOpen = open === item.key;
        const draft = drafts[item.key] ?? { subject: item.subject, body: item.body };
        return (
          <div key={item.key} className="rounded-2xl bg-white ring-1 ring-beige-200">
            <button
              onClick={() => setOpen(isOpen ? null : item.key)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left"
            >
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-forest-700" />
                <div>
                  <p className="font-display font-bold text-charcoal-900">{info?.title ?? item.key}</p>
                  {info && <p className="text-xs text-charcoal-500">{info.description}</p>}
                </div>
              </div>
              <span className="text-xs font-semibold text-forest-700">{isOpen ? 'Close' : 'Edit'}</span>
            </button>
            {isOpen && (
              <div className="border-t border-beige-100 p-5 pt-4">
                {info && (
                  <p className="mb-3 text-xs text-charcoal-400">
                    Available: {info.placeholders.map((p) => `{{${p}}}`).join(', ')}
                  </p>
                )}
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Subject</span>
                  <input
                    className="input-lux"
                    value={draft.subject}
                    onChange={(e) => setDrafts({ ...drafts, [item.key]: { ...draft, subject: e.target.value } })}
                  />
                </label>
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Body</span>
                  <textarea
                    className="input-lux min-h-[160px] resize-y font-mono text-sm"
                    value={draft.body}
                    onChange={(e) => setDrafts({ ...drafts, [item.key]: { ...draft, body: e.target.value } })}
                  />
                </label>
                <button
                  onClick={() => handleSave(item.key)}
                  disabled={saving === item.key}
                  className="mt-3 flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
                >
                  {saving === item.key ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Template</>}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
