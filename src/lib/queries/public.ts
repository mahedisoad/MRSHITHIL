import { createClient } from "@/lib/supabase/server";
import { DEFAULT_THEME_COLORS } from "@/lib/format";
import type {
  HomepageSectionConfig,
  PricingPackageRow,
  ProfessionalTitleRow,
  ProjectCategoryRow,
  ProjectImageRow,
  ProjectRow,
  ServiceRow,
  SiteSettingsRow,
  TestimonialRow,
} from "@/types/database";

export interface PublicProjectCard extends ProjectRow {
  category_name: string | null;
  category_slug: string | null;
  total_views: number;
}

const DEFAULT_SECTIONS: HomepageSectionConfig[] = [
  { key: "hero", enabled: true },
  { key: "projects", enabled: true },
  { key: "services", enabled: true },
  { key: "pricing", enabled: true },
  { key: "about", enabled: true },
  { key: "testimonials", enabled: true },
  { key: "contact_cta", enabled: true },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsRow = {
  id: 1,
  site_name: "আর্কিটেকচার পোর্টফোলিও",
  owner_name: "MR. shithel",
  logo_url: null,
  favicon_url: null,
  profile_image_url: null,
  hero_heading: "আর্কিটেকচারাল ডিজাইন ও 3D ভিজ্যুয়ালাইজেশন",
  hero_description: "",
  hero_image_url: null,
  experience_text: "",
  headline: "",
  about_bio: "",
  about_background: "",
  about_approach: "",
  skills: [],
  location: "বাংলাদেশ",
  availability: "",
  email: null,
  phone: null,
  whatsapp_number: null,
  behance_url: null,
  fiverr_url: null,
  social_links: [],
  nav_labels: {},
  homepage_sections: DEFAULT_SECTIONS,
  theme_colors: DEFAULT_THEME_COLORS,
  footer_text: "",
  copyright_text: "",
  seo_title: "আর্কিটেকচার পোর্টফোলিও",
  seo_description:
    "আর্কিটেকচারাল ডিজাইন এবং 3D ভিজ্যুয়ালাইজেশন পোর্টফোলিও ওয়েবসাইট।",
  updated_at: "",
};

/**
 * Fetches singleton site_settings using the publishable key (RLS-safe).
 */
export async function getSiteSettings(): Promise<SiteSettingsRow> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle<SiteSettingsRow>();

    if (error || !data) {
      return DEFAULT_SITE_SETTINGS;
    }

    return {
      ...DEFAULT_SITE_SETTINGS,
      ...data,
      skills: Array.isArray(data.skills) ? data.skills : [],
      social_links: Array.isArray(data.social_links) ? data.social_links : [],
      homepage_sections:
        Array.isArray(data.homepage_sections) &&
        data.homepage_sections.length > 0
          ? data.homepage_sections
          : DEFAULT_SECTIONS,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getVisibleProfessionalTitles(): Promise<
  ProfessionalTitleRow[]
> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("professional_titles")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data as ProfessionalTitleRow[];
  } catch {
    return [];
  }
}

/**
 * Returns published projects enriched with category info and computed view count
 * strictly from projects.initial_view_count + projects.actual_view_count.
 * Never queries project_views as anon.
 */
async function mapProjectsWithCategories(
  rows: ProjectRow[]
): Promise<PublicProjectCard[]> {
  if (rows.length === 0) return [];

  const categoryIds = Array.from(
    new Set(rows.map((r) => r.category_id).filter(Boolean))
  ) as string[];

  const categoryMap = new Map<string, { name: string; slug: string }>();

  if (categoryIds.length > 0) {
    try {
      const supabase = await createClient();
      const { data: categories } = await supabase
        .from("project_categories")
        .select("id, name, slug")
        .in("id", categoryIds);

      if (categories) {
        for (const cat of categories) {
          categoryMap.set(cat.id as string, {
            name: cat.name as string,
            slug: cat.slug as string,
          });
        }
      }
    } catch {
      // Leave category labels null if unavailable
    }
  }

  return rows.map((row) => {
    const cat = row.category_id ? categoryMap.get(row.category_id) : undefined;
    return {
      ...row,
      category_name: cat?.name ?? null,
      category_slug: cat?.slug ?? null,
      total_views:
        (Number(row.initial_view_count) || 0) +
        (Number(row.actual_view_count) || 0),
    };
  });
}

export async function getFeaturedProjects(
  limit = 6
): Promise<PublicProjectCard[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return mapProjectsWithCategories(data as ProjectRow[]);
  } catch {
    return [];
  }
}

export async function getPublishedProjects(): Promise<PublicProjectCard[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return mapProjectsWithCategories(data as ProjectRow[]);
  } catch {
    return [];
  }
}

export async function getPublishedProjectBySlug(slug: string): Promise<{
  project: PublicProjectCard;
  images: ProjectImageRow[];
} | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle<ProjectRow>();

    if (error || !data) return null;

    const [mapped] = await mapProjectsWithCategories([data]);
    const { data: images } = await supabase
      .from("project_images")
      .select("*")
      .eq("project_id", data.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    return {
      project: mapped,
      images: (images as ProjectImageRow[]) ?? [],
    };
  } catch {
    return null;
  }
}

export async function getProjectCategories(): Promise<ProjectCategoryRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("project_categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error || !data) return [];
    return data as ProjectCategoryRow[];
  } catch {
    return [];
  }
}

export async function getActiveServices(limit?: number): Promise<ServiceRow[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (typeof limit === "number") {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return data as ServiceRow[];
  } catch {
    return [];
  }
}

export async function getActivePricingPackages(
  limit?: number
): Promise<PricingPackageRow[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("pricing_packages")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (typeof limit === "number") {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return (data as PricingPackageRow[]).map((pkg) => ({
      ...pkg,
      features: Array.isArray(pkg.features) ? pkg.features : [],
    }));
  } catch {
    return [];
  }
}

export async function getPublishedTestimonials(
  limit?: number
): Promise<TestimonialRow[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("testimonials")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (typeof limit === "number") {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return data as TestimonialRow[];
  } catch {
    return [];
  }
}
