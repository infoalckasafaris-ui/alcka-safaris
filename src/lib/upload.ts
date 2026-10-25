// Client-side pre-checks for fast user feedback ONLY. These do not stop a
// crafted request sent directly to the Supabase Storage API — the real
// security boundary is the bucket configuration (allowed_mime_types +
// file_size_limit) set in
// supabase/migrations/20260831000100_harden_storage_buckets.sql, which the
// Storage engine enforces server-side regardless of what the client sends.

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'] as const;
export type AllowedVideoType = (typeof ALLOWED_VIDEO_TYPES)[number];

export const MAX_CONTENT_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB — tour/gallery/blog photography
export const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2MB — company logo
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB — hero background video; keep it compressed

const EXTENSION_BY_MIME: Record<AllowedImageType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const VIDEO_EXTENSION_BY_MIME: Record<AllowedVideoType, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

export function assertValidImageFile(file: File, maxBytes: number): void {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as AllowedImageType)) {
    throw new Error('Only JPEG, PNG, or WEBP images are allowed.');
  }
  if (file.size > maxBytes) {
    throw new Error(`Image is too large. Maximum size is ${Math.round(maxBytes / (1024 * 1024))}MB.`);
  }
}

export function assertValidVideoFile(file: File, maxBytes: number): void {
  if (!ALLOWED_VIDEO_TYPES.includes(file.type as AllowedVideoType)) {
    throw new Error('Only MP4 or WEBM videos are allowed.');
  }
  if (file.size > maxBytes) {
    throw new Error(`Video is too large. Maximum size is ${Math.round(maxBytes / (1024 * 1024))}MB — compress it first.`);
  }
}

export function buildVideoPath(file: File, folder?: string): string {
  const ext = VIDEO_EXTENSION_BY_MIME[file.type as AllowedVideoType] ?? 'mp4';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  if (!folder) return name;
  const safeFolder = folder.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'misc';
  return `${safeFolder}/${name}`;
}

// Builds a path from a server-trusted timestamp/random suffix and the
// detected MIME type's extension — never from the user-supplied filename —
// so an uploaded file can't smuggle an unexpected extension or path segment.
export function buildImagePath(file: File, folder?: string): string {
  const ext = EXTENSION_BY_MIME[file.type as AllowedImageType] ?? 'jpg';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  if (!folder) return name;
  const safeFolder = folder.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'misc';
  return `${safeFolder}/${name}`;
}
