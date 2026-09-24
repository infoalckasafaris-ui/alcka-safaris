import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

// Renders a QR code entirely client-side (the `qrcode` package encodes it
// locally into a data URI - no third-party QR-generation API, so the
// destination URL never leaves the visitor's browser). Used in the footer
// to point at the /connect page; see src/pages/Connect.tsx.
export default function QRCodeImage({ value, size = 140, className }: { value: string; size?: number; className?: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, { width: size, margin: 1, color: { dark: '#0a1c16', light: '#ffffff' } })
      .then((url) => { if (active) setDataUrl(url); })
      .catch((err) => console.error('Failed to generate QR code:', err));
    return () => { active = false; };
  }, [value, size]);

  if (!dataUrl) {
    return <div className={className} style={{ width: size, height: size }} aria-hidden="true" />;
  }

  return <img src={dataUrl} alt={`QR code linking to ${value}`} width={size} height={size} className={className} />;
}
