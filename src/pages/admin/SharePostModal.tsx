import { useMemo, useState } from 'react';
import { X, Copy, Check, Download, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { useToast } from '@/lib/toast';
import type { Platform, ShareSubject } from '@/lib/shareSubjects';

// Admin "Share / Post" tool for tours and destinations: builds ready-to-paste
// post text for each platform, a tracked link, and lets the admin download
// the main photo.
// Nothing is posted automatically — Facebook/Instagram/Google Business
// Profile require the business's own logged-in account to publish.

const PRODUCTION_ORIGIN = 'https://www.alckasafaris.com';

function publicOrigin(): string {
  const { hostname, origin } = window.location;
  // Never hand out a localhost link in a social post.
  if (hostname === 'localhost' || hostname === '127.0.0.1') return PRODUCTION_ORIGIN;
  return origin;
}

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram / TikTok' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'google', label: 'Google Business' },
  { id: 'x', label: 'X (Twitter)' },
  { id: 'linkedin', label: 'LinkedIn' },
];

function trackedUrl(base: string, platform: Platform, slug: string): string {
  const source = platform === 'google' ? 'google_business' : platform;
  const medium = platform === 'google' ? 'organic' : 'social';
  return `${base}?utm_source=${source}&utm_medium=${medium}&utm_campaign=${encodeURIComponent(slug)}`;
}

export default function SharePostModal({ subject, onClose }: { subject: ShareSubject; onClose: () => void }) {
  const toast = useToast();
  const [platform, setPlatform] = useState<Platform>('facebook');
  const [copied, setCopied] = useState<'text' | 'link' | null>(null);
  const [downloading, setDownloading] = useState(false);

  const noun = subject.kind === 'tour' ? 'tour' : 'destination';
  const pageUrl = `${publicOrigin()}/${subject.kind === 'tour' ? 'tours' : 'destinations'}/${subject.slug}`;
  const url = trackedUrl(pageUrl, platform, subject.slug);
  const generated = useMemo(() => subject.buildText(platform, url), [subject, platform, url]);
  const [edits, setEdits] = useState<Partial<Record<Platform, string>>>({});
  const text = edits[platform] ?? generated;
  const image = subject.image;

  const copy = async (value: string, which: 'text' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error('Could not copy automatically — select the text and copy it manually.');
    }
  };

  const downloadImage = async () => {
    if (!image) return;
    setDownloading(true);
    try {
      const res = await fetch(image);
      if (!res.ok) throw new Error('fetch failed');
      const blob = await res.blob();
      const ext = blob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${subject.slug}.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      // Cross-origin images that refuse fetch: open it so it can be saved.
      window.open(image, '_blank', 'noopener');
    } finally {
      setDownloading(false);
    }
  };

  const openLinks: Record<Platform, { label: string; href: string } | null> = {
    facebook: { label: 'Open Facebook share', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    instagram: null,
    whatsapp: { label: 'Open WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(text)}` },
    google: { label: 'Open Google Business Profile', href: 'https://business.google.com/locations' },
    x: { label: 'Open X post', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}` },
    linkedin: { label: 'Open LinkedIn share', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
  };
  const open = openLinks[platform];

  const steps: Record<Platform, string[]> = {
    facebook: [
      'Click "Copy text", then "Open Facebook share" (or create a post on your Page).',
      `Paste the text. Facebook shows the ${noun} photo and title${subject.kind === 'tour' ? ' (and price)' : ''} from the link automatically.`,
    ],
    instagram: [
      'Download the photo and copy the text.',
      'In Instagram/TikTok, create a post with the photo and paste the text as the caption.',
      `Put the ${noun} link (Copy link) in your bio or story link sticker — captions do not make links clickable.`,
    ],
    whatsapp: [
      'Click "Open WhatsApp" and choose a chat, group or your Status. The text and link are filled in.',
      `The link preview shows the ${noun} photo${subject.kind === 'tour' ? ' and price' : ''}.`,
    ],
    google: [
      'Download the photo and copy the text.',
      'Open Google Business Profile → "Add update" (or search "my business" on Google while signed in).',
      `Add the photo, paste the text, set the button to "${subject.kind === 'tour' ? 'Book' : 'Learn more'}" and paste the ${noun} link (Copy link).`,
      'Google keeps updates visible for about 6 months — repost or create an "Offer" post for sales.',
    ],
    x: ['Click "Open X post" — the text and link are filled in. Attach the photo if you like.'],
    linkedin: ['Click "Copy text", then "Open LinkedIn share" and paste the text above the link preview.'],
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-forest-950/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="my-8 w-full max-w-3xl rounded-3xl bg-white p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-charcoal-900">Share / Post</h2>
            <p className="mt-0.5 text-sm text-charcoal-500">{subject.title}</p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-charcoal-400 hover:bg-beige-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!subject.isActive && (
          <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
            This {noun} is inactive, so the link will not open for visitors. Make it active before sharing.
          </p>
        )}

        <div className="mb-5 flex flex-wrap gap-2">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlatform(p.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                platform === p.id ? 'bg-forest-700 text-white' : 'bg-beige-100 text-charcoal-600 hover:bg-beige-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <div>
            {image ? (
              <img src={image} alt={subject.title} className="aspect-square w-full rounded-2xl object-cover ring-1 ring-beige-200" />
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl bg-beige-100 p-4 text-center text-xs text-charcoal-400">
                <ImageIcon className="h-8 w-8" />
                No photo yet — upload one in Edit
              </div>
            )}
            <button
              type="button"
              onClick={downloadImage}
              disabled={!image || downloading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-beige-100 py-2.5 text-xs font-semibold text-charcoal-700 hover:bg-beige-200 disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> {downloading ? 'Downloading…' : 'Download photo'}
            </button>
          </div>

          <div className="min-w-0">
            <label className="block">
              <span className="mb-1.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-charcoal-500">
                Post text (you can edit it)
                <span className="font-normal normal-case text-charcoal-400">
                  {text.length}{platform === 'google' ? ' / 1500' : platform === 'x' ? ' / 280' : ''} characters
                </span>
              </span>
              <textarea
                className="input-lux min-h-[240px] resize-y text-sm"
                value={text}
                onChange={(e) => setEdits((m) => ({ ...m, [platform]: e.target.value }))}
              />
            </label>
            {edits[platform] != null && (
              <button
                type="button"
                onClick={() => setEdits((m) => ({ ...m, [platform]: undefined }))}
                className="mt-1 text-xs font-semibold text-charcoal-500 underline hover:text-forest-700"
              >
                Reset to generated text
              </button>
            )}

            <div className="mt-3">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-500">
                {platform === 'google'
                  ? `Link for the "${subject.kind === 'tour' ? 'Book' : 'Learn more'}" button`
                  : subject.kind === 'tour' ? 'Tour link' : 'Destination link'}
              </span>
              <div className="flex gap-2">
                <input className="input-lux min-w-0 flex-1 text-xs" value={url} readOnly onFocus={(e) => e.target.select()} />
                <button
                  type="button"
                  onClick={() => copy(url, 'link')}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-beige-100 px-4 text-xs font-semibold text-charcoal-700 hover:bg-beige-200"
                >
                  {copied === 'link' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy link
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copy(text, 'text')}
                className="flex items-center gap-2 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 hover:bg-gold-400"
              >
                {copied === 'text' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === 'text' ? 'Copied!' : 'Copy text'}
              </button>
              {open && (
                <a
                  href={open.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-800"
                >
                  <ExternalLink className="h-4 w-4" /> {open.label}
                </a>
              )}
            </div>

            <ol className="mt-5 list-decimal space-y-1 rounded-xl bg-beige-50 py-3 pl-8 pr-4 text-xs leading-relaxed text-charcoal-600 ring-1 ring-beige-200">
              {steps[platform].map((s) => <li key={s}>{s}</li>)}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
