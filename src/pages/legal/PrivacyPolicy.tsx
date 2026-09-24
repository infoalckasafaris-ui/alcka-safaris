import { useSettings, useLegalPage } from '@/lib/hooks';
import { useMeta, SITE_NAME } from '@/lib/seo';
import LegalPage from './LegalPage';

export default function PrivacyPolicy() {
  const settings = useSettings();
  const page = useLegalPage('privacy-policy');
  useMeta({
    title: page.title,
    description: page.seo_description || `How ${SITE_NAME} collects, uses, and protects your personal information.`,
    path: '/privacy-policy',
  });
  const email = settings?.email ?? 'hello@alckasafaris.com';
  const contentHtml = page.content
    .replace(/\{\{site_name\}\}/g, SITE_NAME)
    .replace(/\{\{email\}\}/g, email);

  return (
    <LegalPage title={page.title} updated={page.updated_label} contentHtml={contentHtml} />
  );
}
