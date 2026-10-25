import { supabase } from '../supabase';
import { assertValidImageFile, buildImagePath, MAX_CONTENT_IMAGE_BYTES, MAX_LOGO_BYTES } from '../upload';
import type { MessageRow, MessageInsert, BlogPostRow, BlogPostImageRow, SettingsRow } from '../types';

// ============ MESSAGES ============

export async function createMessage(input: MessageInsert): Promise<MessageRow> {
  const { data, error } = await supabase
    .from('messages')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as MessageRow;
}

export async function fetchMessagesAdmin(): Promise<MessageRow[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as MessageRow[];
}

export async function updateMessageStatus(
  id: string,
  status: MessageRow['status']
): Promise<void> {
  const { error } = await supabase.from('messages').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteMessage(id: string): Promise<void> {
  const { error } = await supabase.from('messages').delete().eq('id', id);
  if (error) throw error;
}

// ============ BLOG ============

// Public reads go through useBlogPosts()/useBlogPost() in lib/hooks.ts
// (query Supabase directly).

export async function fetchAllPostsAdmin(): Promise<BlogPostRow[]> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as BlogPostRow[];
}

export async function createPost(input: Partial<BlogPostRow> & { slug: string; title: string; content: string }): Promise<BlogPostRow> {
  const { data, error } = await supabase
    .from('blog_posts')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as BlogPostRow;
}

export async function updatePost(id: string, updates: Partial<BlogPostRow>): Promise<void> {
  const { error } = await supabase.from('blog_posts').update(updates).eq('id', id);
  if (error) throw error;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadBlogImage(file: File): Promise<string> {
  assertValidImageFile(file, MAX_CONTENT_IMAGE_BYTES);
  const path = buildImagePath(file);
  const { error } = await supabase.storage.from('blog-images').upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
  return data.publicUrl;
}

// ============ BLOG POST IMAGES (additional gallery, up to 20) ============

export const MAX_BLOG_POST_IMAGES = 20;

export async function fetchBlogPostImagesAdmin(blogPostId: string): Promise<BlogPostImageRow[]> {
  const { data, error } = await supabase
    .from('blog_post_images')
    .select('*')
    .eq('blog_post_id', blogPostId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as BlogPostImageRow[];
}

export async function addBlogPostImage(blogPostId: string, imageUrl: string, sortOrder: number): Promise<BlogPostImageRow> {
  const { data, error } = await supabase
    .from('blog_post_images')
    .insert({ blog_post_id: blogPostId, image_url: imageUrl, sort_order: sortOrder })
    .select()
    .single();
  if (error) throw error;
  return data as BlogPostImageRow;
}

export async function deleteBlogPostImage(id: string): Promise<void> {
  const { error } = await supabase.from('blog_post_images').delete().eq('id', id);
  if (error) throw error;
}

// ============ SETTINGS ============

export async function fetchSettings(): Promise<SettingsRow | null> {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as SettingsRow | null;
}

export async function updateSettings(updates: Partial<SettingsRow>): Promise<void> {
  const { error } = await supabase.from('settings').update(updates).neq('id', '00000000-0000-0000-0000-000000000000');
  if (error) throw error;
}

export async function uploadLogo(file: File): Promise<string> {
  assertValidImageFile(file, MAX_LOGO_BYTES);
  const path = buildImagePath(file, 'logo');
  const { error } = await supabase.storage.from('company-logo').upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('company-logo').getPublicUrl(path);
  return data.publicUrl;
}
