import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Upload, Eye, EyeOff, Search, Image as ImageIcon } from 'lucide-react';
import {
  fetchAllPostsAdmin, createPost, updatePost, deletePost, uploadBlogImage,
  fetchBlogPostImagesAdmin, addBlogPostImage, deleteBlogPostImage, MAX_BLOG_POST_IMAGES,
} from '@/lib/api/admin';
import type { BlogPostRow, BlogPostImageRow } from '@/lib/types';
import { PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import { slugify } from '@/lib/slugify';
import { useToast } from '@/lib/toast';
import { useConfirmDialog } from '@/components/ConfirmDialog';
import { SITE_NAME } from '@/lib/seo';

const emptyForm = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  cover_image: '',
  author: SITE_NAME,
  is_published: false,
  seo_title: '',
  seo_description: '',
};

export default function AdminBlog() {
  const [posts, setPosts] = useState<BlogPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<BlogPostRow | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const toast = useToast();
  const confirmDialog = useConfirmDialog();

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setPosts(await fetchAllPostsAdmin());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load blog posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter === 'published' && !post.is_published) return false;
      if (statusFilter === 'draft' && post.is_published) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q) ||
        (post.excerpt ?? '').toLowerCase().includes(q)
      );
    });
  }, [posts, search, statusFilter]);

  const startAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowEditor(true);
  };

  const startEdit = (post: BlogPostRow) => {
    setEditing(post);
    setForm({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt ?? '',
      content: post.content,
      cover_image: post.cover_image ?? '',
      author: post.author,
      is_published: post.is_published,
      seo_title: post.seo_title ?? '',
      seo_description: post.seo_description ?? '',
    });
    setShowEditor(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadBlogImage(file);
      setForm((f) => ({ ...f, cover_image: url }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!form.title || !form.content) {
      toast.error('Title and content are required.');
      return;
    }
    const slug = form.slug || slugify(form.title);
    try {
      const payload = {
        slug,
        title: form.title,
        excerpt: form.excerpt || null,
        content: form.content,
        cover_image: form.cover_image || null,
        author: form.author,
        is_published: form.is_published,
        published_at: form.is_published ? new Date().toISOString() : null,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      };
      if (editing) {
        await updatePost(editing.id, payload);
        toast.success('Post updated.');
      } else {
        await createPost(payload);
        toast.success('Post created.');
      }
      setShowEditor(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save post.');
    }
  };

  const handleTogglePublish = async (post: BlogPostRow) => {
    try {
      await updatePost(post.id, {
        is_published: !post.is_published,
        published_at: !post.is_published ? new Date().toISOString() : post.published_at,
      });
      await load();
      toast.success(post.is_published ? 'Post unpublished.' : 'Post published.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update.');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirmDialog({
      title: 'Delete post',
      message: `Delete "${title}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await deletePost(id);
      await load();
      toast.success('Post deleted.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Blog Management"
        description="Write, publish, and manage blog articles."
        action={
          <button onClick={startAdd} className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">
            <Plus className="h-4 w-4" /> New Post
          </button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
          <input
            className="input-lux pl-10"
            placeholder="Search by title, author, or excerpt…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-lux w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
          <option value="all">All Posts</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {showEditor && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-forest-950/80 p-4 backdrop-blur-sm" onClick={() => setShowEditor(false)}>
          <div className="my-8 w-full max-w-2xl rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-charcoal-900">{editing ? 'Edit Post' : 'New Post'}</h2>
              <button onClick={() => setShowEditor(false)} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <input className="input-lux" placeholder="Title" value={form.title} onChange={(e) => { setForm({ ...form, title: e.target.value }); if (!editing) setForm((f) => ({ ...f, slug: slugify(e.target.value) })); }} />
              <input className="input-lux" placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
              <input className="input-lux" placeholder="Author" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
              <input className="input-lux" placeholder="Excerpt (short summary)" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-500">Cover Image</span>
                  <label className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-900">
                    {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} disabled={uploading} />
                  </label>
                </div>
                <input className="input-lux" placeholder="Cover image URL" value={form.cover_image} onChange={(e) => setForm({ ...form, cover_image: e.target.value })} />
                {form.cover_image && (
                  <div className="relative mt-2">
                    <img src={form.cover_image} alt="Cover preview" className="h-32 w-full rounded-lg object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, cover_image: '' })}
                      aria-label="Remove cover image"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <textarea className="input-lux min-h-[200px] resize-y" placeholder="Write your article content here…" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              <label className="flex items-center gap-2 text-sm text-charcoal-700">
                <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="h-4 w-4 accent-forest-700" />
                Publish immediately
              </label>

              <div className="border-t border-beige-200 pt-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">SEO (optional)</p>
                <div className="space-y-4">
                  <input
                    className="input-lux"
                    placeholder={form.title || 'SEO title (overrides page title in search results)'}
                    value={form.seo_title}
                    onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                    maxLength={70}
                  />
                  <textarea
                    className="input-lux min-h-[70px] resize-y"
                    placeholder="SEO description (overrides meta description in search results)"
                    value={form.seo_description}
                    onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                    maxLength={160}
                  />
                  <p className="text-xs text-charcoal-400">Leave blank to use the excerpt automatically. "{SITE_NAME}" is added automatically — no need to type it.</p>
                </div>
              </div>

              <div className="border-t border-beige-200 pt-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-charcoal-500">Additional Images (up to {MAX_BLOG_POST_IMAGES})</p>
                {editing ? (
                  <PostImagesManager blogPostId={editing.id} toast={toast} />
                ) : (
                  <p className="text-xs text-charcoal-400">Save the post first, then reopen it here to add more images.</p>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowEditor(false)} className="rounded-full px-6 py-2.5 text-sm font-semibold text-charcoal-600 hover:bg-beige-100">Cancel</button>
              <button onClick={handleSave} className="rounded-full bg-gold-500 px-6 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400">{editing ? 'Save Changes' : 'Create Post'}</button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-charcoal-400">Loading posts…</div>
      ) : error ? (
        <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
          Unable to load blog posts. {error}
        </div>
      ) : posts.length === 0 ? (
        <EmptyState message="No blog posts yet. Write your first article." />
      ) : filteredPosts.length === 0 ? (
        <EmptyState message="No posts match your search or filter." />
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => (
            <div key={post.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-beige-200">
              {post.cover_image ? (
                <img src={post.cover_image} alt={post.title} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-beige-100 text-charcoal-300"><Plus className="h-6 w-6" /></div>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-charcoal-900">{post.title}</p>
                <p className="truncate text-xs text-charcoal-500">{post.excerpt ?? 'No excerpt'} · {post.author}</p>
              </div>
              <Badge color={post.is_published ? 'green' : 'gray'}>{post.is_published ? 'Published' : 'Draft'}</Badge>
              <div className="flex gap-1">
                <button onClick={() => handleTogglePublish(post)} className="rounded-lg p-2 text-forest-700 hover:bg-forest-50" title={post.is_published ? 'Unpublish' : 'Publish'}>
                  {post.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button onClick={() => startEdit(post)} className="rounded-lg p-2 text-forest-700 hover:bg-forest-50"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(post.id, post.title)} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PostImagesManager({ blogPostId, toast }: { blogPostId: string; toast: ReturnType<typeof useToast> }) {
  const [images, setImages] = useState<BlogPostImageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setImages(await fetchBlogPostImagesAdmin(blogPostId));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load images.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [blogPostId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const remaining = MAX_BLOG_POST_IMAGES - images.length;
    if (remaining <= 0) {
      toast.error(`You've reached the ${MAX_BLOG_POST_IMAGES}-image limit for this post.`);
      e.target.value = '';
      return;
    }
    const toUpload = files.slice(0, remaining);
    if (files.length > toUpload.length) {
      toast.error(`Only ${remaining} more image(s) can be added (${MAX_BLOG_POST_IMAGES} max) — uploading the first ${toUpload.length}.`);
    }
    setUploading(true);
    try {
      let sortOrder = images.length;
      for (const file of toUpload) {
        const url = await uploadBlogImage(file);
        await addBlogPostImage(blogPostId, url, sortOrder);
        sortOrder += 1;
      }
      toast.success(`${toUpload.length} image(s) added.`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBlogPostImage(id);
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to remove image.');
    }
  };

  const atLimit = images.length >= MAX_BLOG_POST_IMAGES;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs text-charcoal-500">{images.length} / {MAX_BLOG_POST_IMAGES} images</span>
        <label className={`flex items-center gap-1 text-xs font-semibold ${atLimit ? 'cursor-not-allowed text-charcoal-300' : 'cursor-pointer text-forest-700 hover:text-forest-900'}`}>
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />} Upload
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleUpload} disabled={uploading || atLimit} />
        </label>
      </div>
      {loading ? (
        <p className="text-xs text-charcoal-400">Loading images…</p>
      ) : images.length === 0 ? (
        <div className="flex h-20 items-center justify-center rounded-lg bg-beige-100 text-charcoal-300">
          <ImageIcon className="h-6 w-6" />
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((img) => (
            <div key={img.id} className="group relative aspect-square overflow-hidden rounded-lg">
              <img src={img.image_url} alt={img.alt_text ?? ''} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => handleDelete(img.id)}
                aria-label="Remove image"
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity hover:bg-black/80 group-hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
