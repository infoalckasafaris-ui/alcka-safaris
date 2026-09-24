import { useEffect, useState } from 'react';
import { Pencil, X, Loader2, Save, FileText } from 'lucide-react';
import { fetchAllLegalPagesAdmin, updateLegalPage } from '@/lib/api/legal';
import type { LegalPageRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';

export default function AdminLegal() {
  const [items, setItems] = useState<LegalPageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<LegalPageRow | null>(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllLegalPagesAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load legal pages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <PageHeader
        title="Legal Pages"
        description="Edit the Terms & Conditions, Privacy Policy, and Cookie Policy pages. Use {{site_name}} and {{email}} to insert your company name and contact email automatically."
      />

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading legal pages…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">Unable to load legal pages. {error}</div>
      ) : items.length === 0 ? (
        <EmptyState message="No legal pages found." />
      ) : (
        <div className="space-y-3">
          {items.map((page) => (
            <div key={page.id} className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-charcoal-900">{page.title}</p>
                <p className="truncate text-xs text-charcoal-500">/{page.slug} · {page.updated_label}</p>
              </div>
              <button onClick={() => setEditing(page)} className="flex items-center gap-1.5 rounded-lg bg-forest-700 px-3 py-2 text-xs font-semibold text-white hover:bg-forest-800">
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <LegalPageEditor page={editing} onClose={() => setEditing(null)} onSaved={async () => { await load(); setEditing(null); }} />
      )}
    </div>
  );
}

function LegalPageEditor({ page, onClose, onSaved }: { page: LegalPageRow; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(page.title);
  const [updatedLabel, setUpdatedLabel] = useState(page.updated_label);
  const [content, setContent] = useState(page.content);
  const [seoDescription, setSeoDescription] = useState(page.seo_description ?? '');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const handleSave = async () => {
    if (!title || !content) {
      toast.error('Title and content are required.');
      return;
    }
    setSaving(true);
    try {
      await updateLegalPage(page.id, {
        title,
        updated_label: updatedLabel,
        content,
        seo_description: seoDescription || null,
      });
      toast.success('Legal page updated.');
      await onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-forest-950/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="my-8 w-full max-w-3xl rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-charcoal-900">Edit {page.title}</h2>
          <button onClick={onClose} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100"><X className="h-5 w-5" /></button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">Page Title</span>
            <input className="input-lux" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">"Last updated" label</span>
            <input className="input-lux" value={updatedLabel} onChange={(e) => setUpdatedLabel(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">
              Content (HTML — use &lt;h2&gt; for section headings, &lt;p&gt; for paragraphs, &lt;ul&gt;/&lt;li&gt; for lists)
            </span>
            <textarea
              className="input-lux min-h-[360px] resize-y font-mono text-xs leading-relaxed"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <span className="mt-1 block text-xs text-charcoal-400">
              Use {'{{site_name}}'} and {'{{email}}'} anywhere you want the current company name or contact email inserted automatically.
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">SEO Description (optional)</span>
            <textarea className="input-lux min-h-[60px] resize-y" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} maxLength={160} />
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-full px-6 py-2.5 text-sm font-semibold text-charcoal-600 transition-colors hover:bg-beige-100">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-gold-400 disabled:opacity-60">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
}
