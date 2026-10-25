import { useEffect, useState } from 'react';
import { Loader2, Save, Upload, Plus, Pencil, Trash2, ChevronUp, ChevronDown, X, Image as ImageIcon } from 'lucide-react';
import {
  fetchAboutContent,
  updateAboutContent,
  uploadAboutImage,
  fetchAllAboutValuesAdmin,
  createAboutValue,
  updateAboutValue,
  deleteAboutValue,
  fetchAllTeamMembersAdmin,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from '@/lib/api/about';
import type { AboutContentRow, AboutValueRow, TeamMemberRow } from '@/lib/types';
import { PageHeader, EmptyState } from '@/components/AdminUI';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';

const ICON_OPTIONS = ['Heart', 'Leaf', 'Users', 'Globe'];

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-charcoal-400">{hint}</span>}
    </label>
  );
}

function ImageField({
  label, url, alt, onUrlChange, onAltChange, folder, toast,
}: {
  label: string;
  url: string;
  alt: string;
  onUrlChange: (v: string) => void;
  onAltChange: (v: string) => void;
  folder: string;
  toast: ReturnType<typeof useToast>;
}) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadAboutImage(file, folder);
      onUrlChange(uploaded);
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">{label}</p>
      <div className="flex items-start gap-4">
        {url ? (
          <img src={url} alt={alt} className="h-24 w-32 shrink-0 rounded-lg object-cover ring-1 ring-beige-200" />
        ) : (
          <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg bg-beige-100 text-charcoal-300">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
        <div className="flex-1 space-y-3">
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {url ? 'Replace Image' : 'Upload Image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
          <input
            className="input-lux text-sm"
            placeholder="Alt text (describes the image for accessibility/SEO)"
            value={alt}
            onChange={(e) => onAltChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default function AdminAbout() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<AboutContentRow>>({});
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchAboutContent();
      setForm(data ?? {});
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to load About page content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = (field: keyof AboutContentRow, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAboutContent(form);
      toast.success('About page content saved. Refresh the About page to see it.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save About page content.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-charcoal-400">Loading About page content…</div>;

  if (loadError) {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
        Unable to load About page content. {loadError}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="About Page"
        description="Edit the content shown on the public About page — hero, story, mission, vision, values, and the final CTA."
      />

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Hero</p>
          <Field label="Eyebrow"><input className="input-lux" value={form.hero_eyebrow ?? ''} onChange={(e) => update('hero_eyebrow', e.target.value)} /></Field>
          <Field label="Title"><input className="input-lux" value={form.hero_title ?? ''} onChange={(e) => update('hero_title', e.target.value)} /></Field>
          <Field label="Subtitle"><textarea className="input-lux min-h-[70px] resize-y" value={form.hero_subtitle ?? ''} onChange={(e) => update('hero_subtitle', e.target.value)} /></Field>
        </div>

        <ImageField
          label="Hero Image"
          url={form.hero_image_url ?? ''}
          alt={form.hero_image_alt ?? ''}
          onUrlChange={(v) => setForm((f) => ({ ...f, hero_image_url: v }))}
          onAltChange={(v) => setForm((f) => ({ ...f, hero_image_alt: v }))}
          folder="about-hero"
          toast={toast}
        />

        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Story</p>
          <Field label="Eyebrow"><input className="input-lux" value={form.story_eyebrow ?? ''} onChange={(e) => update('story_eyebrow', e.target.value)} /></Field>
          <Field label="Heading"><input className="input-lux" value={form.story_heading ?? ''} onChange={(e) => update('story_heading', e.target.value)} /></Field>
          <Field label="Paragraph 1"><textarea className="input-lux min-h-[70px] resize-y" value={form.story_paragraph_1 ?? ''} onChange={(e) => update('story_paragraph_1', e.target.value)} /></Field>
          <Field label="Paragraph 2"><textarea className="input-lux min-h-[70px] resize-y" value={form.story_paragraph_2 ?? ''} onChange={(e) => update('story_paragraph_2', e.target.value)} /></Field>
          <Field label="Paragraph 3"><textarea className="input-lux min-h-[70px] resize-y" value={form.story_paragraph_3 ?? ''} onChange={(e) => update('story_paragraph_3', e.target.value)} /></Field>
          <Field label="Paragraph 4" hint="Leave blank to show only 3 paragraphs."><textarea className="input-lux min-h-[70px] resize-y" value={form.story_paragraph_4 ?? ''} onChange={(e) => update('story_paragraph_4', e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Floating Badge Value" hint='e.g. "5000+"'><input className="input-lux" value={form.story_badge_value ?? ''} onChange={(e) => update('story_badge_value', e.target.value)} /></Field>
            <Field label="Floating Badge Label" hint='e.g. "Happy travelers"'><input className="input-lux" value={form.story_badge_label ?? ''} onChange={(e) => update('story_badge_label', e.target.value)} /></Field>
          </div>
        </div>

        <ImageField
          label="Story Image"
          url={form.story_image_url ?? ''}
          alt={form.story_image_alt ?? ''}
          onUrlChange={(v) => setForm((f) => ({ ...f, story_image_url: v }))}
          onAltChange={(v) => setForm((f) => ({ ...f, story_image_alt: v }))}
          folder="about-story"
          toast={toast}
        />

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Mission</p>
            <Field label="Eyebrow"><input className="input-lux" value={form.mission_eyebrow ?? ''} onChange={(e) => update('mission_eyebrow', e.target.value)} /></Field>
            <Field label="Heading"><input className="input-lux" value={form.mission_heading ?? ''} onChange={(e) => update('mission_heading', e.target.value)} /></Field>
            <Field label="Description"><textarea className="input-lux min-h-[80px] resize-y" value={form.mission_description ?? ''} onChange={(e) => update('mission_description', e.target.value)} /></Field>
          </div>
          <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Vision</p>
            <Field label="Eyebrow"><input className="input-lux" value={form.vision_eyebrow ?? ''} onChange={(e) => update('vision_eyebrow', e.target.value)} /></Field>
            <Field label="Heading"><input className="input-lux" value={form.vision_heading ?? ''} onChange={(e) => update('vision_heading', e.target.value)} /></Field>
            <Field label="Description"><textarea className="input-lux min-h-[80px] resize-y" value={form.vision_description ?? ''} onChange={(e) => update('vision_description', e.target.value)} /></Field>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Values Section Heading</p>
          <p className="text-xs text-charcoal-400">The 4 value cards themselves are managed below.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Eyebrow"><input className="input-lux" value={form.values_eyebrow ?? ''} onChange={(e) => update('values_eyebrow', e.target.value)} /></Field>
            <Field label="Title"><input className="input-lux" value={form.values_title ?? ''} onChange={(e) => update('values_title', e.target.value)} /></Field>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Final CTA</p>
          <Field label="Heading"><input className="input-lux" value={form.cta_heading ?? ''} onChange={(e) => update('cta_heading', e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Button Text"><input className="input-lux" value={form.cta_button_text ?? ''} onChange={(e) => update('cta_button_text', e.target.value)} /></Field>
            <Field label="Button Link"><input className="input-lux" value={form.cta_button_link ?? ''} onChange={(e) => update('cta_button_link', e.target.value)} /></Field>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-beige-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">SEO (optional)</p>
          <Field label="SEO Title"><input className="input-lux" value={form.seo_title ?? ''} onChange={(e) => update('seo_title', e.target.value)} maxLength={70} /></Field>
          <Field label="SEO Description"><textarea className="input-lux min-h-[70px] resize-y" value={form.seo_description ?? ''} onChange={(e) => update('seo_description', e.target.value)} maxLength={160} /></Field>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-forest-950 hover:bg-gold-400 disabled:opacity-60"
        >
          {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save Changes</>}
        </button>
      </div>

      <div className="mt-10">
        <h2 className="mb-4 font-display text-lg font-bold text-charcoal-900">Brand Values</h2>
        <AboutValuesManager />
      </div>

      <div className="mt-10">
        <h2 className="mb-4 font-display text-lg font-bold text-charcoal-900">Team</h2>
        <TeamMembersManager toast={toast} />
      </div>
    </div>
  );
}

function AboutValuesManager() {
  const [items, setItems] = useState<AboutValueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<AboutValueRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [itemForm, setItemForm] = useState({ icon: 'Heart', title: '', description: '' });
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllAboutValuesAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load values.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startAdd = () => { setEditing(null); setItemForm({ icon: 'Heart', title: '', description: '' }); setShowAdd(true); };
  const startEdit = (item: AboutValueRow) => {
    setEditing(item);
    setItemForm({ icon: item.icon, title: item.title, description: item.description });
    setShowAdd(false);
  };
  const cancel = () => { setEditing(null); setShowAdd(false); };

  const handleSubmit = async () => {
    if (!itemForm.title || !itemForm.description) {
      toast.error('Title and description are required.');
      return;
    }
    try {
      if (editing) {
        await updateAboutValue(editing.id, itemForm);
        toast.success('Value updated.');
      } else {
        await createAboutValue({ ...itemForm, sort_order: items.length });
        toast.success('Value added.');
      }
      cancel();
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save value.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({ title: 'Delete value', message: 'Delete this brand value card? This cannot be undone.', confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      await deleteAboutValue(id);
      await load();
      toast.success('Value deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleToggleActive = async (item: AboutValueRow) => {
    try {
      await updateAboutValue(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleReorder = async (item: AboutValueRow, dir: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const swap = items[swapIdx];
    try {
      await Promise.all([
        updateAboutValue(item.id, { sort_order: swap.sort_order }),
        updateAboutValue(swap.id, { sort_order: item.sort_order }),
      ]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reorder.');
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
          <Plus className="h-4 w-4" /> Add Value
        </button>
      </div>

      {(showAdd || editing) && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">{editing ? 'Edit Value' : 'New Value'}</h3>
            <button onClick={cancel} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Icon">
              <select className="input-lux" value={itemForm.icon} onChange={(e) => setItemForm({ ...itemForm, icon: e.target.value })}>
                {ICON_OPTIONS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <Field label="Title"><input className="input-lux" value={itemForm.title} onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })} /></Field>
          </div>
          <div className="mt-3">
            <Field label="Description">
              <textarea className="input-lux min-h-[70px] resize-y" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
            </Field>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={handleSubmit} className="rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">{editing ? 'Save Changes' : 'Add Value'}</button>
            <button onClick={cancel} className="rounded-full px-5 py-2 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading values…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">Unable to load values. {error}</div>
      ) : items.length === 0 ? (
        <EmptyState message="No brand values yet. Add your first one." />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-forest-50 px-2 py-0.5 text-xs font-semibold text-forest-700">{item.icon}</span>
                    <p className="font-display font-bold text-charcoal-900">{item.title}</p>
                    {!item.is_active && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Hidden</span>}
                  </div>
                  <p className="mt-1.5 text-sm text-charcoal-500 line-clamp-2">{item.description}</p>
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
          ))}
        </div>
      )}
    </div>
  );
}

const EMPTY_TEAM_FORM = { full_name: '', role: '', bio: '', photo_url: '', photo_alt: '', email: '', phone: '' };

function TeamMembersManager({ toast }: { toast: ReturnType<typeof useToast> }) {
  const [items, setItems] = useState<TeamMemberRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<TeamMemberRow | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [itemForm, setItemForm] = useState(EMPTY_TEAM_FORM);
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await fetchAllTeamMembersAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load team members.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startAdd = () => { setEditing(null); setItemForm(EMPTY_TEAM_FORM); setShowAdd(true); };
  const startEdit = (item: TeamMemberRow) => {
    setEditing(item);
    setItemForm({
      full_name: item.full_name,
      role: item.role,
      bio: item.bio ?? '',
      photo_url: item.photo_url ?? '',
      photo_alt: item.photo_alt ?? '',
      email: item.email ?? '',
      phone: item.phone ?? '',
    });
    setShowAdd(false);
  };
  const cancel = () => { setEditing(null); setShowAdd(false); };

  const handleSubmit = async () => {
    if (!itemForm.full_name || !itemForm.role) {
      toast.error('Name and role are required.');
      return;
    }
    try {
      if (editing) {
        await updateTeamMember(editing.id, itemForm);
        toast.success('Team member updated.');
      } else {
        await createTeamMember({ ...itemForm, sort_order: items.length });
        toast.success('Team member added.');
      }
      cancel();
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save team member.');
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({ title: 'Delete team member', message: 'Delete this team member? This cannot be undone.', confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    try {
      await deleteTeamMember(id);
      await load();
      toast.success('Team member deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  const handleToggleActive = async (item: TeamMemberRow) => {
    try {
      await updateTeamMember(item.id, { is_active: !item.is_active });
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleReorder = async (item: TeamMemberRow, dir: 'up' | 'down') => {
    const idx = items.findIndex((i) => i.id === item.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const swap = items[swapIdx];
    try {
      await Promise.all([
        updateTeamMember(item.id, { sort_order: swap.sort_order }),
        updateTeamMember(swap.id, { sort_order: item.sort_order }),
      ]);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to reorder.');
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
          <Plus className="h-4 w-4" /> Add Team Member
        </button>
      </div>

      {(showAdd || editing) && (
        <div className="mb-6 rounded-2xl bg-white p-5 ring-1 ring-beige-200">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-charcoal-800">{editing ? 'Edit Team Member' : 'New Team Member'}</h3>
            <button onClick={cancel} className="text-charcoal-400 hover:text-charcoal-600"><X className="h-5 w-5" /></button>
          </div>

          <ImageField
            label="Photo"
            url={itemForm.photo_url}
            alt={itemForm.photo_alt}
            onUrlChange={(v) => setItemForm({ ...itemForm, photo_url: v })}
            onAltChange={(v) => setItemForm({ ...itemForm, photo_alt: v })}
            folder="team"
            toast={toast}
          />

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Full Name"><input className="input-lux" value={itemForm.full_name} onChange={(e) => setItemForm({ ...itemForm, full_name: e.target.value })} /></Field>
            <Field label="Role"><input className="input-lux" value={itemForm.role} onChange={(e) => setItemForm({ ...itemForm, role: e.target.value })} placeholder="e.g. Founder & Lead Guide" /></Field>
          </div>
          <div className="mt-3">
            <Field label="Bio">
              <textarea className="input-lux min-h-[70px] resize-y" value={itemForm.bio} onChange={(e) => setItemForm({ ...itemForm, bio: e.target.value })} />
            </Field>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Email (optional)"><input className="input-lux" type="email" value={itemForm.email} onChange={(e) => setItemForm({ ...itemForm, email: e.target.value })} /></Field>
            <Field label="Phone (optional)"><input className="input-lux" type="tel" value={itemForm.phone} onChange={(e) => setItemForm({ ...itemForm, phone: e.target.value })} /></Field>
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={handleSubmit} className="rounded-full bg-gold-500 px-5 py-2 text-sm font-semibold text-forest-950 hover:bg-gold-400">{editing ? 'Save Changes' : 'Add Team Member'}</button>
            <button onClick={cancel} className="rounded-full px-5 py-2 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading team members…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">Unable to load team members. {error}</div>
      ) : items.length === 0 ? (
        <EmptyState message="No team members yet. Add your first one." />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="rounded-2xl bg-white p-5 ring-1 ring-beige-200">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-1 items-center gap-3">
                  {item.photo_url ? (
                    <img src={item.photo_url} alt={item.photo_alt ?? ''} className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-beige-100 text-charcoal-300">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-display font-bold text-charcoal-900">{item.full_name}</p>
                      {!item.is_active && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Hidden</span>}
                    </div>
                    <p className="text-xs uppercase tracking-wide text-gold-600">{item.role}</p>
                    {(item.email || item.phone) && (
                      <p className="mt-0.5 text-xs text-charcoal-400">{[item.email, item.phone].filter(Boolean).join(' · ')}</p>
                    )}
                  </div>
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
          ))}
        </div>
      )}
    </div>
  );
}
