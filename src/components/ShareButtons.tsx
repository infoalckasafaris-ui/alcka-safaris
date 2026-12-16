import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

// Social share links for a page. The rich preview (photo, title, price)
// that Facebook/WhatsApp/LinkedIn show comes from the server-side
// og:tags injected by netlify/edge-functions/tour-og.ts, not from here.

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
    </svg>
  );
}
function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.4z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
    </svg>
  );
}
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M6.9 8.8H3.5V20h3.4V8.8zM5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM20.5 13.8c0-3-1.6-5.2-4.6-5.2-1.5 0-2.5.8-2.9 1.6V8.8H9.7V20h3.4v-5.6c0-1.5.3-2.9 2.1-2.9s1.9 1.7 1.9 3V20h3.4v-6.2z" />
    </svg>
  );
}

export default function ShareButtons({
  url,
  title,
  text,
  light = false,
}: {
  url: string;
  title: string;
  /** Short message shown before the link (WhatsApp / X / native share). */
  text: string;
  light?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const links = [
    { name: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, icon: <WhatsAppIcon /> },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: <FacebookIcon /> },
    { name: 'X', href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${u}`, icon: <XIcon /> },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: <LinkedInIcon /> },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const btn = light
    ? 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20'
    : 'bg-beige-100 text-charcoal-700 ring-1 ring-beige-200 hover:bg-forest-700 hover:text-white';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`mr-1 text-xs font-semibold uppercase tracking-wide ${light ? 'text-white/70' : 'text-charcoal-500'}`}>
        Share
      </span>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${l.name}`}
          title={`Share on ${l.name}`}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${btn}`}
        >
          {l.icon}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label="Copy link"
        title="Copy link"
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${btn}`}
      >
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
      </button>
      {canNativeShare && (
        <button
          type="button"
          onClick={() => navigator.share({ title, text, url }).catch(() => {})}
          aria-label="More sharing options"
          title="More sharing options"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${btn}`}
        >
          <Share2 className="h-4 w-4" />
        </button>
      )}
      {copied && <span className={`text-xs ${light ? 'text-white/80' : 'text-forest-700'}`}>Link copied</span>}
    </div>
  );
}
