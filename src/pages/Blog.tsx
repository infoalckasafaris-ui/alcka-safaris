import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import PageHero from '@/components/PageHero';
import Reveal from '@/components/Reveal';
import { useBlogPosts, usePageHero } from '@/lib/hooks';
import { images } from '@/data/images';
import { useMeta, useJsonLd, SITE_NAME } from '@/lib/seo';

export default function Blog() {
  const { posts, loading } = useBlogPosts();
  const hero = usePageHero('blog');
  useMeta({
    title: 'Blog',
    description:
      `Travel tips, conservation stories, and tales from the road — stories from the Land of a Thousand Hills, straight from the ${SITE_NAME} team.`,
    path: '/blog',
    image: images.forestTrail,
  });
  useJsonLd('breadcrumb', {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${window.location.origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${window.location.origin}/blog` },
    ],
  });

  return (
    <>
      <PageHero
        eyebrow={hero.hero_eyebrow ?? ''}
        title={hero.hero_title ?? ''}
        subtitle={hero.hero_subtitle ?? ''}
        image={hero.hero_image_url || images.forestTrail}
        loading={hero.loading}
      />

      <section className="bg-beige-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {loading ? (
            <p className="text-center text-charcoal-400">Loading articles…</p>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl bg-white p-12 text-center ring-1 ring-beige-200">
              <p className="text-charcoal-400">No articles have been published yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <Reveal key={post.id} delay={i * 70}>
                  <Link to={`/blog/${post.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl">
                    <div className="relative h-52 overflow-hidden">
                      {post.cover_image ? (
                        <img src={post.cover_image} alt={post.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="h-full w-full bg-forest-100" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="flex items-center gap-1.5 text-xs text-charcoal-400">
                        <Calendar className="h-3.5 w-3.5" />
                        {post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Draft'}
                      </p>
                      <h3 className="mt-2 font-display text-lg font-bold text-charcoal-900">{post.title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-500 line-clamp-3">{post.excerpt ?? ''}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">
                        Read more <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
