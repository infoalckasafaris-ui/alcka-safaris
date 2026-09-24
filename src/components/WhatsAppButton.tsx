import { useSettings } from '@/lib/hooks';
import { SITE_NAME } from '@/lib/seo';
import { buildWhatsAppLink } from '@/lib/whatsapp';

// Renders nothing until a WhatsApp number is configured in Admin → Settings
// — no placeholder/dead link shown to visitors in the meantime.
export default function WhatsAppButton() {
  const settings = useSettings();
  const href = buildWhatsAppLink(settings?.whatsapp, `Hello! I'm interested in booking a tour with ${SITE_NAME}.`);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform duration-300 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:bottom-6 sm:right-6"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-60" aria-hidden="true" />
      <svg viewBox="0 0 32 32" fill="currentColor" className="relative h-7 w-7" aria-hidden="true">
        <path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.34.652 4.527 1.785 6.393L3 29l7.83-2.746A11.93 11.93 0 0 0 16.004 27C22.63 27 28 21.627 28 15S22.63 3 16.004 3Zm0 21.75a9.7 9.7 0 0 1-4.947-1.353l-.355-.21-4.647 1.63 1.552-4.53-.231-.37A9.71 9.71 0 0 1 6.25 15c0-5.38 4.375-9.75 9.754-9.75 5.38 0 9.746 4.37 9.746 9.75s-4.367 9.75-9.746 9.75Zm5.34-7.302c-.293-.147-1.734-.856-2.003-.954-.269-.098-.465-.147-.66.147-.196.293-.758.954-.93 1.15-.171.196-.343.22-.636.073-.293-.147-1.236-.456-2.354-1.454-.87-.776-1.457-1.735-1.628-2.028-.171-.293-.018-.452.129-.598.132-.132.293-.343.44-.514.147-.171.196-.293.293-.489.098-.196.049-.367-.024-.514-.073-.147-.66-1.592-.904-2.18-.238-.573-.48-.495-.66-.504l-.562-.01c-.196 0-.514.073-.783.367-.269.293-1.026 1.003-1.026 2.446s1.051 2.837 1.198 3.033c.147.196 2.07 3.16 5.017 4.43.701.303 1.248.484 1.674.62.703.224 1.343.192 1.849.117.564-.084 1.734-.709 1.979-1.393.245-.685.245-1.271.171-1.394-.073-.122-.269-.196-.562-.343Z" />
      </svg>
    </a>
  );
}
