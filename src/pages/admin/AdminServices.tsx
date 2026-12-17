import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, ChevronUp, ChevronDown, EyeOff, Eye } from 'lucide-react';
import { fetchAllServicesAdmin, createService, updateService, deleteService } from '@/lib/api/services';
import type { ServiceRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

// Must match the icon names mapped in src/components/ServiceIcon.tsx's iconMap —
// picking a name outside this list simply renders no icon on the public
// site, so the options here are kept in sync with that map.
const ICON_OPTIONS = ['Compass', 'Route', 'Car', 'Clock', 'ShieldCheck', 'Leaf', 'Plane', 'Building2', 'Briefcase', 'CalendarCheck', 'Bike'];

export default function AdminServices() {
  const [items, setItems] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [icon, setIcon] = useState(ICON_OPTIONS[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllServicesAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!title) {
      toast.error('Title is required.');
      return;
    }
    try {
      await createService({ icon, title, description, sort_order: items.length });
      setIcon(ICON_OPTIONS[0]); setTitle(''); setDescription('');
      setShowAdd(false);
      await load();
      toast.success('Service added.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add service.');
    }
  };

  const handleSave = async () => {
    if (!editing || !title) {
      toast.error('Title is required.');
      return;
    }
    try {
      await updateService(editing.id, { icon, title, description });
      setEditing(null); setIcon(ICON_OPTIONS[0]); setTitle(''); setDescription('');
      await load();
      toast.success('Service updated.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Delete service',
      message: 'Delete this service? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteService(id);
      await load();
      toast.success('Service deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleReorder = async (item: ServiceRow, dir: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const swap = items[swapIdx];
    try {
      await Promise.all([
        updateService(item.id, { sort_order: swap.sort_order }),
        updateService(swap.id, { sort_order: item.sort_order }),
      ]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reorder.');
    }
  };

  const handleToggleActive = async (item: ServiceRow) => {
    try {
      await updateService(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const startEdit = (item: ServiceRow) => {
    setEditing(item);
    setIcon(item.icon);
    setTitle(item.title);
    setDescription(item.description ?? '');
    setShowAdd(false);
  };

  const startAdd = () => {
    setShowAdd(true);
    setEditing(null);
    setIcon(ICON_OPTIONS[0]);
    setTitle('');
    setDescription('');
  };

  const cancel = () => {
    setEditing(null); setShowAdd(false); setIcon(ICON_OPTIONS[0]); setTitle(''); setDescription('');
  };

  return (
    <div>
      <PageHeader
        title="Services"
        description="Add, edit, reorder, and show/hide the services listed on the homepage."
        action={
          <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
            <Plus className="h-4 w-4" /> Add Service
          </button>
        }
      />

      {(showAdd || editing) && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">{editing ? 'Edit Service' : 'New Service'}</h3>
            <button onClick={cancel} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
            <select className="input-lux" value={icon} onChange={(e) => setIcon(e.target.value)}>
              {ICON_OPTIONS.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
            <input className="input-lux" placeholder="Service title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <textarea className="input-lux mt-3 min-h-[70px] resize-y" placeholder="Short description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="mt-3 flex gap-2">
            <button onClick={editing ? handleSave : handleAdd} className="rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">
              {editing ? 'Save Changes' : 'Add Service'}
            </button>
            <button onClick={cancel} className="rounded-full px-5 py-2 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading services…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load services. {error}
        </div>
      ) : items.length === 0 ? (
        <EmptyState message="No services yet. Add your first one." />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-beige-100 px-2 py-0.5 text-xs font-semibold text-charcoal-500">{item.icon}</span>
                    <p className="font-display font-bold text-charcoal-900">{item.title}</p>
                    {!item.is_active && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Hidden</span>}
                  </div>
                  {item.description && <p className="mt-1.5 text-sm text-charcoal-500 line-clamp-2">{item.description}</p>}
                </div>
                <div className="flex flex-col gap-1">
                  <button onClick={() => handleReorder(item, 'up')} disabled={idx === 0} className="rounded p-1 text-charcoal-400 hover:bg-beige-100 disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button>
                  <button onClick={() => handleReorder(item, 'down')} disabled={idx === items.length - 1} className="rounded p-1 text-charcoal-400 hover:bg-beige-100 disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => startEdit(item)} className="rounded-lg p-2 text-forest-700 hover:bg-forest-50"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => handleToggleActive(item)} className="rounded-lg p-2 text-blue-600 hover:bg-blue-50" title={item.is_active ? 'Hide' : 'Show'}>
                    {item.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
