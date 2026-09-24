import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  MapPin,
  Globe,
  FileText,
  Image as ImageIcon,
  Star,
  MessageSquare,
  Send,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { StatCard, PageHeader, Badge, EmptyState } from '@/components/AdminUI';
import type { BookingRow, MessageRow, TourRow, BlogPostRow, TestimonialRow } from '@/lib/types';

type Stats = {
  totalTours: number;
  activeTours: number;
  totalDestinations: number;
  publishedPosts: number;
  galleryImages: number;
  testimonials: number;
  totalBookings: number;
  pendingBookings: number;
  unreadMessages: number;
  newsletterSubscribers: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentBookings, setRecentBookings] = useState<BookingRow[]>([]);
  const [recentMessages, setRecentMessages] = useState<MessageRow[]>([]);
  const [recentTours, setRecentTours] = useState<TourRow[]>([]);
  const [recentPosts, setRecentPosts] = useState<BlogPostRow[]>([]);
  const [recentTestimonials, setRecentTestimonials] = useState<TestimonialRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [
          totalTours, activeTours, totalDestinations, publishedPosts, galleryImages,
          testimonials, totalBookings, pendingBookings, unreadMessages, newsletterSubscribers,
          rBookings, rMessages, rTours, rPosts, rTestimonials,
        ] = await Promise.all([
          supabase.from('tours').select('*', { count: 'exact', head: true }),
          supabase.from('tours').select('*', { count: 'exact', head: true }).eq('is_active', true),
          supabase.from('destinations').select('*', { count: 'exact', head: true }),
          supabase.from('blog_posts').select('*', { count: 'exact', head: true }).eq('is_published', true),
          supabase.from('gallery').select('*', { count: 'exact', head: true }),
          supabase.from('testimonials').select('*', { count: 'exact', head: true }),
          supabase.from('bookings').select('*', { count: 'exact', head: true }),
          supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
          supabase.from('messages').select('*', { count: 'exact', head: true }).eq('status', 'unread'),
          supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }),
          supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(5),
          supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(5),
          supabase.from('tours').select('*').order('created_at', { ascending: false }).limit(5),
          supabase.from('blog_posts').select('*').order('created_at', { ascending: false }).limit(5),
          supabase.from('testimonials').select('*').order('created_at', { ascending: false }).limit(5),
        ]);

        const firstError = [
          totalTours, activeTours, totalDestinations, publishedPosts, galleryImages,
          testimonials, totalBookings, pendingBookings, unreadMessages, newsletterSubscribers,
          rBookings, rMessages, rTours, rPosts, rTestimonials,
        ].find((r) => r.error)?.error;
        if (firstError) throw firstError;

        setStats({
          totalTours: totalTours.count ?? 0,
          activeTours: activeTours.count ?? 0,
          totalDestinations: totalDestinations.count ?? 0,
          publishedPosts: publishedPosts.count ?? 0,
          galleryImages: galleryImages.count ?? 0,
          testimonials: testimonials.count ?? 0,
          totalBookings: totalBookings.count ?? 0,
          pendingBookings: pendingBookings.count ?? 0,
          unreadMessages: unreadMessages.count ?? 0,
          newsletterSubscribers: newsletterSubscribers.count ?? 0,
        });
        setRecentBookings((rBookings.data as BookingRow[]) ?? []);
        setRecentMessages((rMessages.data as MessageRow[]) ?? []);
        setRecentTours((rTours.data as TourRow[]) ?? []);
        setRecentPosts((rPosts.data as BlogPostRow[]) ?? []);
        setRecentTestimonials((rTestimonials.data as TestimonialRow[]) ?? []);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const bookingStatusBadge = (s: string) => {
    const map: Record<string, { color: string; label: string }> = {
      pending: { color: 'amber', label: 'Pending' },
      confirmed: { color: 'green', label: 'Confirmed' },
      cancelled: { color: 'red', label: 'Cancelled' },
      completed: { color: 'blue', label: 'Completed' },
    };
    const cfg = map[s] ?? map.pending;
    return <Badge color={cfg.color}>{cfg.label}</Badge>;
  };

  if (loading) {
    return <div className="py-20 text-center text-charcoal-400">Loading dashboard…</div>;
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl bg-red-50 p-8 text-center text-sm text-red-700 ring-1 ring-red-200">
        Unable to load dashboard data. {error}
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome back — here's what's happening with your tours." />

      {/* Stats grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Tours" value={stats.totalTours} icon={MapPin} color="blue" />
        <StatCard label="Active Tours" value={stats.activeTours} icon={MapPin} color="forest" />
        <StatCard label="Destinations" value={stats.totalDestinations} icon={Globe} color="gold" />
        <StatCard label="Published Posts" value={stats.publishedPosts} icon={FileText} color="charcoal" />
        <StatCard label="Gallery Images" value={stats.galleryImages} icon={ImageIcon} color="blue" />
        <StatCard label="Testimonials" value={stats.testimonials} icon={Star} color="gold" />
        <StatCard label="Total Bookings" value={stats.totalBookings} icon={CalendarCheck} color="forest" />
        <StatCard label="Pending Bookings" value={stats.pendingBookings} icon={Clock} color="amber" />
        <StatCard label="Unread Messages" value={stats.unreadMessages} icon={MessageSquare} color="red" />
        <StatCard label="Newsletter Subscribers" value={stats.newsletterSubscribers} icon={Send} color="green" />
      </div>

      {/* Recent activity */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <RecentCard title="Recent Bookings" viewAllHref="/admin/bookings">
          {recentBookings.length === 0 ? (
            <EmptyState message="No bookings yet." />
          ) : (
            <ul className="space-y-3">
              {recentBookings.map((b) => (
                <li key={b.id} className="flex items-center justify-between rounded-xl bg-beige-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal-800">{b.full_name}</p>
                    <p className="truncate text-xs text-charcoal-500">{b.email} · {b.preferred_tour ?? 'Custom'}</p>
                  </div>
                  {bookingStatusBadge(b.status)}
                </li>
              ))}
            </ul>
          )}
        </RecentCard>

        <RecentCard title="Recent Messages" viewAllHref="/admin/messages">
          {recentMessages.length === 0 ? (
            <EmptyState message="No messages yet." />
          ) : (
            <ul className="space-y-3">
              {recentMessages.map((m) => (
                <li key={m.id} className="flex items-center justify-between rounded-xl bg-beige-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-charcoal-800">{m.name}</p>
                    <p className="truncate text-xs text-charcoal-500">{m.message}</p>
                  </div>
                  {m.status === 'unread' ? <Badge color="gold">New</Badge> : <Badge>Read</Badge>}
                </li>
              ))}
            </ul>
          )}
        </RecentCard>

        <RecentCard title="Recently Added Tours" viewAllHref="/admin/tours">
          {recentTours.length === 0 ? (
            <EmptyState message="No tours yet." />
          ) : (
            <ul className="space-y-3">
              {recentTours.map((t) => (
                <li key={t.id} className="flex items-center justify-between rounded-xl bg-beige-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal-800">{t.title}</p>
                    <p className="truncate text-xs text-charcoal-500">{t.duration_label}</p>
                  </div>
                  {t.is_active ? <Badge color="green">Active</Badge> : <Badge color="red">Inactive</Badge>}
                </li>
              ))}
            </ul>
          )}
        </RecentCard>

        <RecentCard title="Recently Published Blog Posts" viewAllHref="/admin/blog">
          {recentPosts.length === 0 ? (
            <EmptyState message="No blog posts yet." />
          ) : (
            <ul className="space-y-3">
              {recentPosts.map((p) => (
                <li key={p.id} className="flex items-center justify-between rounded-xl bg-beige-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal-800">{p.title}</p>
                    <p className="truncate text-xs text-charcoal-500">by {p.author}</p>
                  </div>
                  {p.is_published ? <Badge color="green">Published</Badge> : <Badge>Draft</Badge>}
                </li>
              ))}
            </ul>
          )}
        </RecentCard>

        <RecentCard title="Recent Testimonials" viewAllHref="/admin/testimonials">
          {recentTestimonials.length === 0 ? (
            <EmptyState message="No testimonials yet." />
          ) : (
            <ul className="space-y-3">
              {recentTestimonials.map((t) => (
                <li key={t.id} className="flex items-center justify-between rounded-xl bg-beige-50 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-charcoal-800">{t.name} · {t.country}</p>
                    <p className="truncate text-xs text-charcoal-500">{t.quote}</p>
                  </div>
                  {t.status === 'approved' ? <Badge color="green">Approved</Badge> : t.status === 'rejected' ? <Badge color="red">Rejected</Badge> : <Badge color="amber">Pending</Badge>}
                </li>
              ))}
            </ul>
          )}
        </RecentCard>
      </div>
    </div>
  );
}

function RecentCard({ title, viewAllHref, children }: { title: string; viewAllHref: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-charcoal-900">{title}</h2>
        <Link to={viewAllHref} className="flex items-center gap-1 text-sm font-semibold text-forest-700 hover:text-forest-900">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {children}
    </div>
  );
}
