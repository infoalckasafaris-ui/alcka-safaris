import { useSettings, useLegalPage } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';
import LegalPage from './LegalPage';

export default function TermsConditions() {
  const settings = useSettings();
  const page = useLegalPage('terms-conditions');
  useMeta({
    title: page.title,
    description: page.seo_description || `The terms and conditions for booking a tour with ${SITE_NAME}.`,
    path: '/terms-conditions',
  });
  const email = settings?.email ?? 'hello@alckasafaris.com';
  const contentHtml = page.content
    .replace(/\{\{site_name\}\}/g, SITE_NAME)
    .replace(/\{\{email\}\}/g, email);

  return (
    <LegalPage title={page.title} updated={page.updated_label} contentHtml={contentHtml} />
  );
}
