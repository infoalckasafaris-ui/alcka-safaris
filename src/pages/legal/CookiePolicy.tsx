import { useSettings, useLegalPage } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';
import LegalPage from './LegalPage';

export default function CookiePolicy() {
  const settings = useSettings();
  const page = useLegalPage('cookie-policy');
  useMeta({
    title: page.title,
    description: page.seo_description || 'What cookies and local storage this site actually uses.',
    path: '/cookie-policy',
  });
  const email = settings?.email ?? 'hello@alckasafaris.com';
  const contentHtml = page.content
    .replace(/\{\{site_name\}\}/g, SITE_NAME)
    .replace(/\{\{email\}\}/g, email);

  return (
    <LegalPage title={page.title} updated={page.updated_label} contentHtml={contentHtml} />
  );
}
