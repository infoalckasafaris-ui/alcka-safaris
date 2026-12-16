// Database row types matching the Supabase schema

export type TourRow = {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  duration_label: string;
  duration_days: number;
  price_from: number;
  sale_price: number | null;
  show_price: boolean;
  difficulty: string;
  best_for: string | null;
  highlights: string[];
  includes: string[];
  excludes: string[];
  not_suitable_for: string[];
  languages: string | null;
  pickup_info: string | null;
  cancellation_info: string | null;
  what_to_pack: string[];
  best_time: string | null;
  max_travelers: number;
  featured: boolean;
  is_active: boolean;
  available_dates: string[] | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

export type TourImageRow = {
  id: string;
  tour_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
};

export type TourItineraryRow = {
  id: string;
  tour_id: string;
  day_number: number;
  title: string;
  description: string;
  subtitle: string | null;
  highlights: string[] | null;
  overnight: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TourWithImages = TourRow & { images: TourImageRow[]; itinerary: TourItineraryRow[] };

export type ServiceRow = {
  id: string;
  icon: string;
  title: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type DestinationAttraction = { title: string; detail: string };
export type DestinationWeather = { season: string; months: string; temp: string; detail: string };

export type DestinationRow = {
  id: string;
  slug: string;
  name: string;
  region: string;
  short: string;
  history: string;
  attractions: DestinationAttraction[];
  weather: DestinationWeather[];
  tips: string[];
  best_time: string;
  featured_tour_id: string | null;
  is_active: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

export type DestinationImageRow = {
  id: string;
  destination_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
};

export type DestinationWithImages = DestinationRow & { images: DestinationImageRow[] };

export type BookingRow = {
  id: string;
  customer_id: string | null;
  tour_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  arrival_date: string | null;
  departure_date: string | null;
  adults: number;
  children: number;
  preferred_tour: string | null;
  budget_range: string | null;
  accommodation: string | null;
  transportation: string | null;
  special_requests: string | null;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  created_at: string;
};

export type CustomerRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string | null;
  created_at: string;
};

export type GalleryRow = {
  id: string;
  image_url: string;
  alt_text: string | null;
  category: string;
  is_featured: boolean;
  created_at: string;
};

export type TestimonialRow = {
  id: string;
  name: string;
  country: string;
  rating: number;
  quote: string;
  avatar_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
};

export type BlogPostRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  author: string;
  is_published: boolean;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

export type BlogPostImageRow = {
  id: string;
  blog_post_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
};

export type BlogPostWithImages = BlogPostRow & { images: BlogPostImageRow[] };

export type SettingsRow = {
  id: string;
  company_name: string;
  slogan: string;
  logo_url: string | null;
  phone: string;
  email: string;
  whatsapp: string | null;
  address: string;
  business_hours: string;
  facebook_url: string | null;
  instagram_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  default_seo_title: string | null;
  default_seo_description: string | null;
  newsletter_blurb: string | null;
  footer_description: string | null;
  contact_heading: string | null;
  contact_subtitle: string | null;
  contact_seo_description: string | null;
  nav_cta_text: string | null;
  nav_cta_link: string | null;
  google_reviews_url: string | null;
  tripadvisor_url: string | null;
  updated_at: string;
};

export type HomeContentRow = {
  id: string;
  hero_eyebrow: string | null;
  hero_heading_line1: string | null;
  hero_heading_line2: string | null;
  hero_description: string | null;
  hero_primary_button_text: string | null;
  hero_primary_button_link: string | null;
  hero_secondary_button_text: string | null;
  hero_secondary_button_link: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  hero_video_url: string | null;
  mission_eyebrow: string | null;
  mission_heading: string | null;
  mission_description: string | null;
  mission_link_text: string | null;
  mission_image_1_url: string | null;
  mission_image_1_alt: string | null;
  mission_image_2_url: string | null;
  mission_image_2_alt: string | null;
  mission_badge_value: string | null;
  mission_badge_label: string | null;
  features_eyebrow: string | null;
  features_title: string | null;
  features_description: string | null;
  features_cta_text: string | null;
  tours_eyebrow: string | null;
  tours_title: string | null;
  tours_description: string | null;
  tours_cta_text: string | null;
  destinations_eyebrow: string | null;
  destinations_title: string | null;
  destinations_description: string | null;
  testimonials_eyebrow: string | null;
  testimonials_title: string | null;
  testimonials_description: string | null;
  testimonials_bg_image_url: string | null;
  cta_heading: string | null;
  cta_description: string | null;
  cta_bg_image_url: string | null;
  cta_primary_button_text: string | null;
  cta_primary_button_link: string | null;
  cta_secondary_button_text: string | null;
  cta_secondary_button_link: string | null;
  updated_at: string;
};

export type HomeStatRow = {
  id: string;
  value: number;
  suffix: string;
  label: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type HomeFeatureRow = {
  id: string;
  icon: string;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type AboutContentRow = {
  id: string;
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  story_eyebrow: string | null;
  story_heading: string | null;
  story_paragraph_1: string | null;
  story_paragraph_2: string | null;
  story_paragraph_3: string | null;
  story_paragraph_4: string | null;
  story_image_url: string | null;
  story_image_alt: string | null;
  story_badge_value: string | null;
  story_badge_label: string | null;
  mission_eyebrow: string | null;
  mission_heading: string | null;
  mission_description: string | null;
  vision_eyebrow: string | null;
  vision_heading: string | null;
  vision_description: string | null;
  values_eyebrow: string | null;
  values_title: string | null;
  cta_heading: string | null;
  cta_button_text: string | null;
  cta_button_link: string | null;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
};

export type AboutValueRow = {
  id: string;
  icon: string;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type EmailTemplateRow = {
  id: string;
  key: string;
  subject: string;
  body: string;
  updated_at: string;
};

export type TeamMemberRow = {
  id: string;
  full_name: string;
  role: string;
  bio: string | null;
  photo_url: string | null;
  photo_alt: string | null;
  email: string | null;
  phone: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type WhyChooseUsStep = { num: string; title: string; text: string };

export type WhyChooseUsContentRow = {
  id: string;
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  difference_eyebrow: string | null;
  difference_title: string | null;
  difference_description: string | null;
  steps_eyebrow: string | null;
  steps_title: string | null;
  steps: WhyChooseUsStep[];
  cta_heading: string | null;
  cta_button_text: string | null;
  cta_button_link: string | null;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
};

export type ToursContentRow = {
  id: string;
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
};

export type PageHeroRow = {
  id: string;
  slug: string;
  hero_eyebrow: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  updated_at: string;
};

export type LegalPageRow = {
  id: string;
  slug: string;
  title: string;
  updated_label: string;
  content: string;
  seo_description: string | null;
  updated_at: string;
};

export type PageViewRow = {
  id: string;
  path: string;
  session_id: string;
  referrer_host: string | null;
  created_at: string;
};

export type NewsletterSubscriberRow = {
  id: string;
  email: string;
  created_at: string;
};

export type AdminRow = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
};

// Input types for inserts/updates

export type TourInsert = Partial<Omit<TourRow, 'id' | 'created_at' | 'updated_at'>> & {
  slug: string;
  title: string;
};

export type BookingInsert = {
  full_name: string;
  email: string;
  phone: string;
  country?: string;
  arrival_date?: string;
  departure_date?: string;
  adults: number;
  children: number;
  preferred_tour?: string;
  budget_range?: string;
  accommodation?: string;
  transportation?: string;
  special_requests?: string;
  tour_id?: string | null;
};

export type MessageInsert = {
  name: string;
  email: string;
  subject?: string;
  message: string;
};
