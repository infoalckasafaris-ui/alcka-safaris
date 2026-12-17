import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/lib/auth';
import { ToastProvider } from '@/lib/toast';
import { ConfirmDialogProvider } from '@/components/ConfirmDialog';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ScrollToTop from '@/components/ScrollToTop';
import PageViewTracker from '@/components/PageViewTracker';
import ProtectedRoute from '@/components/ProtectedRoute';
import OrganizationSchema from '@/components/OrganizationSchema';
import RouteLoader from '@/components/RouteLoader';

// Home stays eager — it's the most common landing page, and it shouldn't
// need an extra chunk round-trip before first paint. Every other route is
// lazy-loaded so a visitor browsing the public site never downloads the
// admin dashboard's JS, and vice versa.
import Home from '@/pages/Home';

const About = lazy(() => import('@/pages/About'));
const WhyChooseUs = lazy(() => import('@/pages/WhyChooseUs'));
const Services = lazy(() => import('@/pages/Services'));
const Tours = lazy(() => import('@/pages/Tours'));
const TourDetail = lazy(() => import('@/pages/TourDetail'));
const Destinations = lazy(() => import('@/pages/Destinations'));
const DestinationDetail = lazy(() => import('@/pages/DestinationDetail'));
const Gallery = lazy(() => import('@/pages/Gallery'));
const Faq = lazy(() => import('@/pages/Faq'));
const Booking = lazy(() => import('@/pages/Booking'));
const Contact = lazy(() => import('@/pages/Contact'));
const Connect = lazy(() => import('@/pages/Connect'));
const Blog = lazy(() => import('@/pages/Blog'));
const BlogDetail = lazy(() => import('@/pages/BlogDetail'));
const PrivacyPolicy = lazy(() => import('@/pages/legal/PrivacyPolicy'));
const TermsConditions = lazy(() => import('@/pages/legal/TermsConditions'));
const CookiePolicy = lazy(() => import('@/pages/legal/CookiePolicy'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'));
const AdminForgotPassword = lazy(() => import('@/pages/admin/AdminForgotPassword'));
const AdminResetPassword = lazy(() => import('@/pages/admin/AdminResetPassword'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminHome = lazy(() => import('@/pages/admin/AdminHome'));
const AdminAbout = lazy(() => import('@/pages/admin/AdminAbout'));
const AdminWhyChooseUs = lazy(() => import('@/pages/admin/AdminWhyChooseUs'));
const AdminContact = lazy(() => import('@/pages/admin/AdminContact'));
const AdminLegal = lazy(() => import('@/pages/admin/AdminLegal'));
const AdminTours = lazy(() => import('@/pages/admin/AdminTours'));
const AdminToursContent = lazy(() => import('@/pages/admin/AdminToursContent'));
const AdminPageHeroes = lazy(() => import('@/pages/admin/AdminPageHeroes'));
const AdminServices = lazy(() => import('@/pages/admin/AdminServices'));
const AdminDestinations = lazy(() => import('@/pages/admin/AdminDestinations'));
const AdminBookings = lazy(() => import('@/pages/admin/AdminBookings'));
const AdminGallery = lazy(() => import('@/pages/admin/AdminGallery'));
const AdminTestimonials = lazy(() => import('@/pages/admin/AdminTestimonials'));
const AdminFaqs = lazy(() => import('@/pages/admin/AdminFaqs'));
const AdminBlog = lazy(() => import('@/pages/admin/AdminBlog'));
const AdminMessages = lazy(() => import('@/pages/admin/AdminMessages'));
const AdminNewsletter = lazy(() => import('@/pages/admin/AdminNewsletter'));
const AdminSettings = lazy(() => import('@/pages/admin/AdminSettings'));

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <ConfirmDialogProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            {/* Admin auth routes (no layout) */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
            <Route path="/admin/reset-password" element={<AdminResetPassword />} />

            {/* Admin protected routes (with layout) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout>
                    <AdminDashboard />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/home"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminHome /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/about"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminAbout /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/why-choose-us"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminWhyChooseUs /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/contact"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminContact /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/legal"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminLegal /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tours"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminTours /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/tours-hero"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminToursContent /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/page-heroes"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminPageHeroes /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/services"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminServices /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/destinations"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminDestinations /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminBookings /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/gallery"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminGallery /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/testimonials"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminTestimonials /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/faqs"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminFaqs /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/blog"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminBlog /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/messages"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminMessages /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/newsletter"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminNewsletter /></AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute>
                  <AdminLayout><AdminSettings /></AdminLayout>
                </ProtectedRoute>
              }
            />

            {/* Public routes (with navbar + footer) */}
            <Route
              path="/*"
              element={
                <div className="flex min-h-screen flex-col">
                  {/* Only logged for the public site — admin pages aren't
                      counted as website visitor traffic. */}
                  <PageViewTracker />
                  <OrganizationSchema />
                  <Navbar />
                  <main className="flex-1">
                    <Suspense fallback={<RouteLoader />}>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/why-choose-us" element={<WhyChooseUs />} />
                        <Route path="/services" element={<Services />} />
                        <Route path="/tours" element={<Tours />} />
                        <Route path="/tours/:slug" element={<TourDetail />} />
                        <Route path="/destinations" element={<Destinations />} />
                        <Route path="/destinations/:slug" element={<DestinationDetail />} />
                        <Route path="/gallery" element={<Gallery />} />
                        <Route path="/faq" element={<Faq />} />
                        <Route path="/booking" element={<Booking />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/connect" element={<Connect />} />
                        <Route path="/blog" element={<Blog />} />
                        <Route path="/blog/:slug" element={<BlogDetail />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                        <Route path="/terms-conditions" element={<TermsConditions />} />
                        <Route path="/cookie-policy" element={<CookiePolicy />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </main>
                  <Footer />
                  <WhatsAppButton />
                </div>
              }
            />
          </Routes>
        </Suspense>
      </BrowserRouter>
      </ConfirmDialogProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
