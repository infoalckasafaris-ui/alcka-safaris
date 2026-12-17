import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSettings } from '@/lib/hooks';
import { SITE_NAME } from '@/lib/seo';
import BrandLogo from '@/components/BrandLogo';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Tour Packages', path: '/tours' },
  { label: 'Our Services', path: '/services' },
  { label: 'Why Travel With Us', path: '/why-choose-us' },
  { label: 'Destinations', path: '/destinations' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Blog', path: '/blog' },
  { label: 'FAQ', path: '/faq' },
  { label: 'Contact', path: '/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const settings = useSettings();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-forest-950/95 shadow-lg shadow-black/20 backdrop-blur-md transition-all duration-500">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8">
        <Link to="/" className="group flex shrink-0 items-center" aria-label={`${SITE_NAME} home`}>
          <BrandLogo className="h-12 transition-transform duration-300 group-hover:scale-105 xl:h-14 2xl:h-16" />
        </Link>

        <ul className="hidden items-center xl:flex">
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`relative whitespace-nowrap px-2.5 py-2 text-sm font-medium transition-colors duration-300 2xl:px-3.5 ${
                    active ? 'text-gold-300' : 'text-white/85 hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-2.5 -bottom-0.5 h-px bg-gold-400 transition-transform duration-300 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden shrink-0 xl:block">
          <Link
            to={settings?.nav_cta_link || '/booking'}
            className="whitespace-nowrap rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-forest-950 transition-all duration-300 hover:bg-gold-400 hover:shadow-lg hover:shadow-gold-500/30"
          >
            {settings?.nav_cta_text || 'Book Your Adventure'}
          </Link>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 xl:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <div
        className={`overflow-hidden bg-forest-950/98 transition-[max-height] duration-500 xl:hidden ${
          open ? 'max-h-screen' : 'max-h-0'
        }`}
      >
        <ul className="flex flex-col gap-1 px-5 py-4">
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`block rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                    active ? 'bg-white/10 text-gold-300' : 'text-white/90 hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          <li className="pt-2">
            <Link
              to={settings?.nav_cta_link || '/booking'}
              className="block rounded-full bg-gold-500 px-6 py-3 text-center text-sm font-semibold text-forest-950"
            >
              {settings?.nav_cta_text || 'Book Your Adventure'}
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
