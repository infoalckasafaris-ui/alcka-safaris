import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, ChevronUp, ChevronDown, Search } from 'lucide-react';
import { fetchAllFaqsAdmin, createFaq, updateFaq, deleteFaq } from '@/lib/api/content';
import type { FaqRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

export default function AdminFaqs() {
  const [items, setItems] = useState<FaqRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<FaqRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [search, setSearch] = useState('');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllFaqsAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load FAQs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q));
  }, [items, search]);

  const handleAdd = async () => {
    if (!question || !answer) {
      toast.error('Question and answer are required.');
      return;
    }
    try {
      await createFaq(question, answer, items.length);
      setQuestion(''); setAnswer('');
      setShowAdd(false);
      await load();
      toast.success('FAQ added.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to add FAQ.');
    }
  };

  const handleSave = async () => {
    if (!editing || !question || !answer) {
      toast.error('Question and answer are required.');
      return;
    }
    try {
      await updateFaq(editing.id, { question, answer });
      setEditing(null); setQuestion(''); setAnswer('');
      await load();
      toast.success('FAQ updated.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Delete FAQ',
      message: 'Delete this FAQ? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteFaq(id);
      await load();
      toast.success('FAQ deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleReorder = async (item: FaqRow, dir: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const swap = items[swapIdx];
    try {
      await Promise.all([
        updateFaq(item.id, { sort_order: swap.sort_order }),
        updateFaq(swap.id, { sort_order: item.sort_order }),
      ]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reorder.');
    }
  };

  const handleToggleActive = async (item: FaqRow) => {
    try {
      await updateFaq(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const startEdit = (item: FaqRow) => {
    setEditing(item);
    setQuestion(item.question);
    setAnswer(item.answer);
    setShowAdd(false);
  };

  const startAdd = () => {
    setShowAdd(true);
    setEditing(null);
    setQuestion('');
    setAnswer('');
  };

  const cancel = () => {
    setEditing(null); setShowAdd(false); setQuestion(''); setAnswer('');
  };

  return (
    <div>
      <PageHeader
        title="FAQ Management"
        description="Add, edit, reorder, and toggle FAQs that appear on the public site."
        action={
          <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
            <Plus className="h-4 w-4" /> Add FAQ
          </button>
        }
      />

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
        <input
          className="input-lux pl-10"
          placeholder="Search questions or answers…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {(showAdd || editing) && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">{editing ? 'Edit FAQ' : 'New FAQ'}</h3>
            <button onClick={cancel} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <input className="input-lux mb-3" placeholder="Question" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <textarea className="input-lux min-h-[100px] resize-y" placeholder="Answer" value={answer} onChange={(e) => setAnswer(e.target.value)} />
          <div className="mt-3 flex gap-2">
            <button onClick={editing ? handleSave : handleAdd} className="rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">
              {editing ? 'Save Changes' : 'Add FAQ'}
            </button>
            <button onClick={cancel} className="rounded-full px-5 py-2 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading FAQs…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load FAQs. {error}
        </div>
      ) : items.length === 0 ? (
        <EmptyState message="No FAQs yet. Add your first one." />
      ) : filteredItems.length === 0 ? (
        <EmptyState message="No FAQs match your search." />
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const idx = items.findIndex((i) => i.id === item.id);
            return (
              <div key={item.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-charcoal-300">#{item.sort_order + 1}</span>
                      <p className="font-display font-bold text-charcoal-900">{item.question}</p>
                      {!item.is_active && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Hidden</span>}
                    </div>
                    <p className="mt-1.5 text-sm text-charcoal-500 line-clamp-2">{item.answer}</p>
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
            );
          })}
        </div>
      )}
    </div>
  );
}
