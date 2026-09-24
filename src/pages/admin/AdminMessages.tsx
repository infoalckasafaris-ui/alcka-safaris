import { useEffect, useState } from 'react';
import { Trash2, MailOpen, Archive, X, Mail } from 'lucide-react';
import { fetchMessagesAdmin, updateMessageStatus, deleteMessage } from '@/lib/api/admin';
import type { MessageRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

export default function AdminMessages() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewing, setViewing] = useState<MessageRow | null>(null);
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setMessages(await fetchMessagesAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleView = (msg: MessageRow) => {
    setViewing(msg);
    if (msg.status === 'unread') {
      updateMessageStatus(msg.id, 'read').then(() => {
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, status: 'read' } : m)));
      }).catch(() => {
        toast.error('Failed to mark message as read.');
      });
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await updateMessageStatus(id, 'archived');
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: 'archived' } : m)));
      setViewing(null);
      toast.success('Message archived.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to archive.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({
      title: 'Delete message',
      message: 'Delete this message? This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setViewing(null);
      toast.success('Message deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div>
      <PageHeader title="Messages" description={`${unreadCount} unread message${unreadCount !== 1 ? 's' : ''}`} />

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading messages…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load messages. {error}
        </div>
      ) : messages.length === 0 ? (
        <EmptyState message="No messages yet." />
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 transition-colors ${msg.status === 'unread' ? 'ring-gold-300' : 'ring-beige-200'}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${msg.status === 'unread' ? 'bg-gold-500 text-forest-950' : 'bg-beige-100 text-charcoal-400'}`}>
                <Mail className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-charcoal-800">{msg.name}</p>
                  {msg.status === 'unread' && <Badge color="gold">New</Badge>}
                  {msg.status === 'archived' && <Badge>Archived</Badge>}
                </div>
                <p className="truncate text-sm text-charcoal-500">{msg.subject ? `${msg.subject} — ` : ''}{msg.message}</p>
              </div>
              <span className="hidden shrink-0 text-xs text-charcoal-400 sm:block">{new Date(msg.created_at).toLocaleDateString()}</span>
              <button onClick={() => handleView(msg)} className="rounded-lg bg-forest-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-800">View</button>
            </div>
          ))}
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950/80 p-4 backdrop-blur-sm" onClick={() => setViewing(null)}>
          <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-charcoal-900">Message</h2>
              <button onClick={() => setViewing(null)} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100"><X className="h-5 w-5" /></button>
            </div>
            <dl className="space-y-3 text-sm">
              {[['From', viewing.name], ['Email', viewing.email], ['Subject', viewing.subject ?? '—'], ['Date', new Date(viewing.created_at).toLocaleString()]].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-beige-100 pb-2">
                  <dt className="font-medium text-charcoal-500">{label}</dt>
                  <dd className="text-right font-semibold text-charcoal-800">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 rounded-xl bg-beige-50 p-4">
              <p className="text-sm leading-relaxed text-charcoal-700">{viewing.message}</p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <a href={`mailto:${viewing.email}`} className="flex items-center gap-1.5 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800">
                <MailOpen className="h-4 w-4" /> Reply
              </a>
              <button onClick={() => handleArchive(viewing.id)} className="flex items-center gap-1.5 rounded-full bg-beige-100 px-5 py-2.5 text-sm font-semibold text-charcoal-600 hover:bg-beige-200">
                <Archive className="h-4 w-4" /> Archive
              </button>
              <button onClick={() => handleDelete(viewing.id)} className="flex items-center gap-1.5 rounded-full bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100">
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
