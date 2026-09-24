import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2, Eye, X } from 'lucide-react';
import { fetchBookingsAdmin, updateBookingStatus, deleteBooking } from '@/lib/api/bookings';
import type { BookingRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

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
    </div>
  );
}
