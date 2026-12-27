export type UserRole = "admin" | "user";
export type ProjectStatus = "draft" | "published";
export type ModerationStatus = "pending" | "approved" | "hidden";
export type ContactMessageStatus = "unread" | "read" | "archived";

export interface ThemeColors {
  primary: string;
  accent: string;
  dark: string;
  muted: string;
}

export interface HomepageSectionConfig {
  key:
    | "hero"
    | "projects"
    | "services"
    | "pricing"
    | "about"
    | "testimonials"
    | "contact_cta";
  enabled: boolean;
}

export interface SocialLinkItem {
  label: string;
  url: string;
}

export interface ProfileRow {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface SiteSettingsRow {
  id: number;
  site_name: string;
  owner_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  profile_image_url: string | null;
  hero_heading: string;
  hero_description: string;
  hero_image_url: string | null;
  experience_text: string;
  headline: string;
  about_bio: string;
  about_background: string;
  about_approach: string;
  skills: string[];
  location: string;
  availability: string;
  email: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  behance_url: string | null;
  fiverr_url: string | null;
  social_links: SocialLinkItem[];
  nav_labels: Record<string, string>;
  homepage_sections: HomepageSectionConfig[];
  theme_colors: ThemeColors;
  footer_text: string;
  copyright_text: string;
  seo_title: string;
  seo_description: string;
  updated_at: string;
}

export interface ProfessionalTitleRow {
  id: string;
  title_bn: string;
  title_en: string | null;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  created_at: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  category_id: string | null;
  short_description: string;
  description: string;
  location: string | null;
  design_type: string | null;
  completion_date: string | null;
  details: Record<string, string>;
  cover_image_url: string | null;
  cover_thumb_url: string | null;
  status: ProjectStatus;
  is_featured: boolean;
  initial_view_count: number;
  actual_view_count: number;
  initial_rating: number;
  seo_title: string | null;
  seo_description: string | null;
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectImageRow {
  id: string;
  project_id: string;
  media_file_id: string | null;
  image_url: string;
  thumb_url: string | null;
  alt_text: string;
  is_cover: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProjectViewRow {
  id: string;
  project_id: string;
  visitor_hash: string;
  viewed_at: string;
}

export interface ProjectRatingRow {
  id: string;
  project_id: string;
  rating: number;
  visitor_hash: string;
  status: ModerationStatus;
  created_at: string;
}

export interface ProjectCommentRow {
  id: string;
  project_id: string;
  rating_id: string | null;
  author_name: string;
  comment: string;
  visitor_hash: string;
  status: ModerationStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceRow {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_url: string | null;
  thumb_url: string | null;
  icon: string | null;
  starting_price: number | null;
  related_category_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PricingPackageRow {
  id: string;
  name: string;
  price_bdt: number;
  short_description: string;
  features: string[];
  revisions: string;
  delivery_time: string;
  image_url: string | null;
  thumb_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRow {
  id: string;
  client_name: string;
  client_designation: string | null;
  content: string;
  client_image_url: string | null;
  rating: number | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  created_at: string;
}

export interface MediaFileRow {
  id: string;
  storage_path: string;
  thumb_path: string | null;
  public_url: string;
  thumb_url: string | null;
  file_name: string;
  mime_type: "image/webp" | "image/jpeg" | "image/png";
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  alt_text: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface RateLimitEventRow {
  id: string;
  action: string;
  key_hash: string;
  created_at: string;
}
