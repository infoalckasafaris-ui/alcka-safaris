import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

type LegalPageProps = {
  title: string;
  updated: string;
  children?: ReactNode;
  contentHtml?: string;
};

// Shared shell for the legal pages (Privacy/Terms/Cookies). No typography
// plugin is installed in this project, so prose spacing is applied to the
// child h2/p/ul/strong/a tags directly via Tailwind's arbitrary child-
// selector syntax rather than a `prose` class. Content is admin-authored
// HTML stored in the legal_pages table (rendered via dangerouslySetInnerHTML
// — safe here since only trusted admins, already gated by RLS, can ever
// write to that table); `children` remains supported as a fallback so this
// shell still works if ever used without CMS content.
export default function LegalPage({ title, updated, children, contentHtml }: LegalPageProps) {
  return (
    <>
      <div className="bg-forest-950 pb-14 pt-28 text-white">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-white/60 transition-colors hover:text-gold-300">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <h1 className="mt-5 font-display text-3xl font-bold md:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-white/50">{updated}</p>
        </div>
      </div>
      <section className="bg-beige-50 py-16">
        {contentHtml ? (
          <div
            className="mx-auto max-w-3xl px-5 text-charcoal-700 lg:px-8
              [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-charcoal-900 [&_h2]:first:mt-0
              [&_p]:mt-3 [&_p]:leading-relaxed
              [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5
              [&_a]:font-semibold [&_a]:text-forest-700 [&_a]:underline [&_a]:underline-offset-2
              [&_.legal-notice]:mt-10 [&_.legal-notice]:rounded-2xl [&_.legal-notice]:bg-gold-50 [&_.legal-notice]:p-5 [&_.legal-notice]:text-sm [&_.legal-notice]:text-charcoal-600 [&_.legal-notice]:ring-1 [&_.legal-notice]:ring-gold-200"
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
        ) : (
          <div
            className="mx-auto max-w-3xl px-5 text-charcoal-700 lg:px-8
              [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-charcoal-900 [&_h2]:first:mt-0
              [&_p]:mt-3 [&_p]:leading-relaxed
              [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5
              [&_a]:font-semibold [&_a]:text-forest-700 [&_a]:underline [&_a]:underline-offset-2
              [&_.legal-notice]:mt-10 [&_.legal-notice]:rounded-2xl [&_.legal-notice]:bg-gold-50 [&_.legal-notice]:p-5 [&_.legal-notice]:text-sm [&_.legal-notice]:text-charcoal-600 [&_.legal-notice]:ring-1 [&_.legal-notice]:ring-gold-200"
          >
            {children}
          </div>
        )}
      </section>
    </>
  );
}
