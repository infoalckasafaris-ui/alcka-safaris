import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Calendar, ArrowRight } from 'lucide-react';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { useBlogPost, useBlogPosts } from '@/lib/hooks';
import { images } from '@/data/images';
import { useMeta, useJsonLd, SITE_NAME } from '@/lib/seo';

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { post, loading } = useBlogPost(slug);
  const { posts } = useBlogPosts();

  useMeta({
    title: post?.seo_title || post?.title || 'Article',
    description: post?.seo_description || post?.excerpt || `Stories from the Land of a Thousand Hills, from ${SITE_NAME}.`,
    path: `/blog/${slug ?? ''}`,
    image: post?.cover_image ?? undefined,
    type: 'article',
  });
  useJsonLd(
    'blogposting',
    post
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt ?? undefined,
          image: post.cover_image ?? undefined,
          datePublished: post.published_at ?? undefined,
          dateModified: post.updated_at ?? post.published_at ?? undefined,
          author: { '@type': 'Organization', name: post.author },
        }
      : null
  );
  useJsonLd(
    'breadcrumb',
    post
      ? {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${window.location.origin}/blog` },
            { '@type': 'ListItem', position: 3, name: post.title, item: `${window.location.origin}/blog/${post.slug}` },
          ],
        }
      : null
  );

  if (!slug) return <Navigate to="/blog" replace />;
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-beige-50"><p className="text-charcoal-400">Loading article…</p></div>;
  }
  if (!post) return <Navigate to="/blog" replace />;

  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <section className="relative flex min-h-[55vh] items-end overflow-hidden">
        <div className="absolute inset-0">
          {post.cover_image ? (
            <img src={post.cover_image} alt={post.title} className="h-full w-full object-cover animate-zoom-slow" />
          ) : (
            <img src={images.forestTrail} alt="" className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/50 to-forest-950/30" />
        </div>
        <div className="relative mx-auto w-full max-w-3xl px-5 pb-14 pt-32 lg:px-8">
          <Link to="/blog" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-gold-300">
            <ArrowLeft className="h-4 w-4" /> All Articles
          </Link>
          <p className="flex items-center gap-1.5 text-sm text-gold-300">
            <Calendar className="h-4 w-4" />
            {post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight text-white md:text-5xl text-balance">{post.title}</h1>
          <p className="mt-3 text-sm text-white/60">By {post.author}</p>
        </div>
      </section>

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <Reveal>
            {post.excerpt && <p className="mb-6 font-sans text-xl font-medium leading-relaxed text-charcoal-700">{post.excerpt}</p>}
            <div className="prose prose-lg max-w-none whitespace-pre-wrap text-base leading-relaxed text-charcoal-600">{post.content}</div>
          </Reveal>

          {post.images.length > 0 && (
            <Reveal className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {post.images.map((img) => (
                <div key={img.id} className="aspect-square overflow-hidden rounded-2xl">
                  <img
                    src={img.image_url}
                    alt={img.alt_text || post.title}
                    loading="lazy" decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </div>
              ))}
            </Reveal>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="Keep Reading" title="More articles" />
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <Link key={p.id} to={`/blog/${p.slug}`} className="group flex flex-col overflow-hidden rounded-3xl bg-beige-50 shadow-sm ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl">
                  <div className="h-40 overflow-hidden">
                    {p.cover_image ? <img src={p.cover_image} alt={p.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" /> : <div className="h-full w-full bg-forest-100" />}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-base font-bold text-charcoal-900">{p.title}</h3>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">Read <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
