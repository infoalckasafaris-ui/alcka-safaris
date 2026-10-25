import { type ReactNode, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Home,
  Info,
  MapPin,
  Globe,
  CalendarCheck,
  Image,
  Star,
  Sparkles,
  HelpCircle,
  FileText,
  MessageSquare,
  Send,
  Mail,
  Scale,
  Settings,
  LogOut,
  Menu,
  X,
  Compass,
  ExternalLink,
  ImagePlus,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useMeta, SITE_NAME } from '@/lib/seo';
import { useSettings } from '@/lib/hooks';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Home Page', path: '/admin/home', icon: Home },
  { label: 'About Page', path: '/admin/about', icon: Info },
  { label: 'Tours', path: '/admin/tours', icon: MapPin },
  { label: 'Tours Hero', path: '/admin/tours-hero', icon: Image },
  { label: 'Page Heroes', path: '/admin/page-heroes', icon: ImagePlus },
  { label: 'Services', path: '/admin/services', icon: Briefcase },
  { label: 'Destinations', path: '/admin/destinations', icon: Globe },
  { label: 'Bookings', path: '/admin/bookings', icon: CalendarCheck },
  { label: 'Gallery', path: '/admin/gallery', icon: Image },
  { label: 'Testimonials', path: '/admin/testimonials', icon: Star },
  { label: 'Why Choose Us', path: '/admin/why-choose-us', icon: Sparkles },
  { label: 'FAQs', path: '/admin/faqs', icon: HelpCircle },
  { label: 'Blog', path: '/admin/blog', icon: FileText },
  { label: 'Messages', path: '/admin/messages', icon: MessageSquare },
  { label: 'Contact Page', path: '/admin/contact', icon: Mail },
  { label: 'Newsletter', path: '/admin/newsletter', icon: Send },
  { label: 'Legal Pages', path: '/admin/legal', icon: Scale },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { admin, signOut } = useAuth();
  const navigate = useNavigate();
  const settings = useSettings();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useMeta({ title: 'Admin', description: `${SITE_NAME} admin dashboard.`, path: window.location.pathname, noindex: true });

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-beige-50">
      {/* Mobile header */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-forest-950 px-5 py-3 lg:hidden">
        <Link to="/admin" className="flex items-center gap-2 text-white">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt={SITE_NAME} className="h-6 w-6 shrink-0 rounded-full object-cover" />
          ) : (
            <Compass className="h-5 w-5 text-gold-400" />
          )}
          <span className="font-display font-bold">Alcka Admin</span>
        </Link>
        <button onClick={() => setSidebarOpen(true)} className="text-white" aria-label="Open menu">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-forest-950 text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-5">
            <Link to="/admin" className="flex items-center gap-2.5">
              {settings?.logo_url ? (
                <img src={settings.logo_url} alt={SITE_NAME} className="h-9 w-9 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-forest-950">
                  <Compass className="h-5 w-5" />
                </span>
              )}
              <span className="font-display text-lg font-bold">Alcka</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="text-white/60 lg:hidden" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-gold-500 text-forest-950' : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <item.icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="border-t border-white/10 px-3 py-4">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
              View Website
            </a>
            <div className="mt-2 rounded-xl bg-white/5 px-4 py-3">
              <p className="text-xs text-white/50">Signed in as</p>
              <p className="truncate text-sm font-semibold text-white">{admin?.full_name ?? 'Administrator'}</p>
              <p className="truncate text-xs text-white/50">{admin?.email}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-red-500/20 hover:text-red-300"
            >
              <LogOut className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <main className="lg:ml-64">
        <div className="mx-auto max-w-6xl px-5 py-8 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
