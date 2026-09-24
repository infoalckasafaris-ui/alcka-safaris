import { useEffect, useState } from 'react';

// Renders the homepage hero's background media: a video when the admin has
// configured one (Admin -> Home -> Hero -> "Hero Video URL"), otherwise the
// existing hero image exactly as before. The image is always used as the
// video's `poster` too, so there's zero layout shift and a sensible frame
// shows immediately while the video loads (or if it fails to load).
//
// Respects prefers-reduced-motion: a visitor with that preference sees the
// still poster image instead of an autoplaying video.
export default function HeroMedia({
  videoUrl,
  imageUrl,
  imageAlt,
  className,
}: {
  videoUrl?: string | null;
  imageUrl: string;
  imageAlt: string;
  className?: string;
}) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  if (videoUrl && !reducedMotion) {
    return (
      <video
        className={className}
        src={videoUrl}
        poster={imageUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <img src={imageUrl} alt={imageAlt} className={className} />
      </video>
    );
  }

  return <img src={imageUrl} alt={imageAlt} className={className} />;
}
