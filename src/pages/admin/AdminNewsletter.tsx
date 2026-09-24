import { useEffect, useState } from 'react';
import { Trash2, Mail, Copy, Check, Download } from 'lucide-react';
import { fetchNewsletterAdmin, deleteNewsletterSubscriber } from '@/lib/api/newsletter';
import type { NewsletterSubscriberRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

export default function AdminNewsletter() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setSubscribers(await fetchNewsletterAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load subscribers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Remove subscriber',
      message: 'Remove this subscriber from the newsletter list?',
      confirmLabel: 'Remove',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteNewsletterSubscriber(id);
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      toast.success('Subscriber removed.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to remove subscriber.');
    }
  };

  const copyAll = () => {
    navigator.clipboard.writeText(subscribers.map((s) => s.email).join(', '));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportCsv = () => {
    const header = 'email,subscribed_at';
    const rows = subscribers.map((s) => `${s.email},${s.created_at}`);
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('CSV export downloaded.');
  };

  return (
    <div>
      <PageHeader
        title="Newsletter"
        description={`${subscribers.length} subscriber${subscribers.length !== 1 ? 's' : ''}`}
        action={
          subscribers.length > 0 ? (
            <div className="flex gap-2">
              <button onClick={copyAll} className="flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-sm font-semibold text-white hover:bg-forest-800">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy all emails'}
              </button>
              <button onClick={exportCsv} className="flex items-center gap-1.5 rounded-full bg-gold-500 px-4 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">
                <Download className="h-4 w-4" /> Export CSV
              </button>
            </div>
          ) : undefined
        }
      />

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading subscribers…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-6 text-center text-sm text-red-700 ring-1 ring-red-200">{error}</div>
      ) : subscribers.length === 0 ? (
        <EmptyState message="No newsletter subscribers yet." />
      ) : (
        <div className="space-y-3">
          {subscribers.map((s) => (
            <div key={s.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-beige-200">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-beige-100 text-charcoal-400">
                <Mail className="h-5 w-5" />
              </span>
              <p className="min-w-0 flex-1 truncate font-semibold text-charcoal-800">{s.email}</p>
              <span className="hidden shrink-0 text-xs text-charcoal-400 sm:block">{new Date(s.created_at).toLocaleDateString()}</span>
              <button onClick={() => handleDelete(s.id)} className="rounded-lg p-2 text-charcoal-400 hover:bg-red-50 hover:text-red-600" aria-label="Remove subscriber">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
