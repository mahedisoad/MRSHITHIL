import { cache } from "react";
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

interface ProjectWithCategoryJoin extends ProjectRow {
  project_categories: { name: string; slug: string } | null;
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
 * React cache() deduplicates calls across generateMetadata, layout, and page
 * within a single request while keeping pages dynamic across requests.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettingsRow> => {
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
});

export const getVisibleProfessionalTitles = cache(
  async (): Promise<ProfessionalTitleRow[]> => {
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
);

function mapJoinedProjects(
  rows: ProjectWithCategoryJoin[]
): PublicProjectCard[] {
  return rows.map(({ project_categories, ...row }) => ({
    ...row,
    category_name: project_categories?.name ?? null,
    category_slug: project_categories?.slug ?? null,
    total_views:
      (Number(row.initial_view_count) || 0) +
      (Number(row.actual_view_count) || 0),
  }));
}

export const getFeaturedProjects = cache(
  async (limit = 6): Promise<PublicProjectCard[]> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*, project_categories(name, slug)")
        .eq("status", "published")
        .eq("is_featured", true)
        .order("sort_order", { ascending: true })
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error || !data) return [];
      return mapJoinedProjects(data as ProjectWithCategoryJoin[]);
    } catch {
      return [];
    }
  }
);

export const getPublishedProjects = cache(
  async (): Promise<PublicProjectCard[]> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*, project_categories(name, slug)")
        .eq("status", "published")
        .order("sort_order", { ascending: true })
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (error || !data) return [];
      return mapJoinedProjects(data as ProjectWithCategoryJoin[]);
    } catch {
      return [];
    }
  }
);

export interface PublicRatingSummary {
  averageRating: number;
  totalRatings: number;
  hasRealRatings: boolean;
}

export interface PublicCommentItem {
  id: string;
  author_name: string;
  comment: string;
  rating: number | null;
  created_at: string;
}

export const PUBLIC_COMMENTS_PAGE_SIZE = 10;

interface ApprovedCommentJoinRow {
  id: string;
  author_name: string;
  comment: string;
  created_at: string;
  project_ratings: { rating: number } | null;
}

function mapApprovedComments(rows: ApprovedCommentJoinRow[]): PublicCommentItem[] {
  return rows.map((c) => ({
    id: c.id,
    author_name: c.author_name || "অজ্ঞাত দর্শক",
    comment: c.comment,
    rating: c.project_ratings?.rating ?? null,
    created_at: c.created_at,
  }));
}

export interface PublicCommentCursor {
  createdAt: string;
  id: string;
}

export async function getApprovedProjectCommentsPage(
  slug: string,
  cursor?: PublicCommentCursor | null
): Promise<{
  comments: PublicCommentItem[];
  totalComments: number;
  hasMore: boolean;
  nextCursor: PublicCommentCursor | null;
} | null> {
  try {
    const supabase = await createClient();
    const { data: project, error: projErr } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle<{ id: string }>();

    if (projErr || !project) return null;

    let query = supabase
      .from("project_comments")
      .select("id, author_name, comment, created_at, project_ratings(rating)", {
        count: "exact",
      })
      .eq("project_id", project.id)
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(PUBLIC_COMMENTS_PAGE_SIZE + 1);

    if (cursor) {
      query = query.or(
        `created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`
      );
    }

    const { data, count, error } = await query;

    if (error) return null;

    const allRows = (data as unknown as ApprovedCommentJoinRow[]) ?? [];
    const hasMore = allRows.length > PUBLIC_COMMENTS_PAGE_SIZE;
    const pageRows = hasMore
      ? allRows.slice(0, PUBLIC_COMMENTS_PAGE_SIZE)
      : allRows;
    const comments = mapApprovedComments(pageRows);
    const totalComments = count ?? comments.length;
    const last = comments[comments.length - 1];

    return {
      comments,
      totalComments,
      hasMore,
      nextCursor:
        hasMore && last ? { createdAt: last.created_at, id: last.id } : null,
    };
  } catch {
    return null;
  }
}

export const getPublishedProjectBySlug = cache(
  async (
    slug: string
  ): Promise<{
    project: PublicProjectCard;
    images: ProjectImageRow[];
    ratingSummary: PublicRatingSummary;
    comments: PublicCommentItem[];
    totalComments: number;
    hasMoreComments: boolean;
    nextCommentsCursor: PublicCommentCursor | null;
  } | null> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("projects")
        .select("*, project_categories(name, slug)")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle<ProjectWithCategoryJoin>();

      if (error || !data) return null;

      const [mapped] = mapJoinedProjects([data]);

      const [
        { data: images },
        { data: summaryRows },
        { data: commentRows, count: totalCommentsCount },
      ] = await Promise.all([
        supabase
          .from("project_images")
          .select("*")
          .eq("project_id", data.id)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true }),
        supabase.rpc("get_project_rating_summary", {
          p_project_id: data.id,
        }),
        supabase
          .from("project_comments")
          .select(
            "id, author_name, comment, created_at, project_ratings(rating)",
            { count: "exact" }
          )
          .eq("project_id", data.id)
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .limit(PUBLIC_COMMENTS_PAGE_SIZE + 1),
      ]);

      const summaryRow = Array.isArray(summaryRows)
        ? summaryRows[0]
        : summaryRows;

      const ratingSummary: PublicRatingSummary = summaryRow
        ? {
            averageRating: Number(summaryRow.average_rating),
            totalRatings: Number(summaryRow.total_ratings),
            hasRealRatings: Boolean(summaryRow.has_real_ratings),
          }
        : {
            averageRating: Number(data.initial_rating || 4.75),
            totalRatings: 0,
            hasRealRatings: false,
          };

      const allRows = (commentRows as unknown as ApprovedCommentJoinRow[]) ?? [];
      const hasMoreComments = allRows.length > PUBLIC_COMMENTS_PAGE_SIZE;
      const pageRows = hasMoreComments
        ? allRows.slice(0, PUBLIC_COMMENTS_PAGE_SIZE)
        : allRows;
      const comments = mapApprovedComments(pageRows);
      const totalComments = totalCommentsCount ?? comments.length;
      const last = comments[comments.length - 1];

      return {
        project: mapped,
        images: (images as ProjectImageRow[]) ?? [],
        ratingSummary,
        comments,
        totalComments,
        hasMoreComments,
        nextCommentsCursor:
          hasMoreComments && last
            ? { createdAt: last.created_at, id: last.id }
            : null,
      };
    } catch {
      return null;
    }
  }
);

export const getProjectCategories = cache(
  async (): Promise<ProjectCategoryRow[]> => {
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
);

export const getActiveServices = cache(
  async (limit?: number): Promise<ServiceRow[]> => {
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
);

export interface ServiceExampleProject {
  id: string;
  title: string;
  slug: string;
}

export interface ServiceWithExamples extends ServiceRow {
  example_projects: ServiceExampleProject[];
}

export const getActiveServicesWithExamples = cache(
  async (): Promise<ServiceWithExamples[]> => {
    const services = await getActiveServices();
    if (services.length === 0) return [];

    const categoryIds = Array.from(
      new Set(
        services
          .map((s) => s.related_category_id)
          .filter((id): id is string => Boolean(id))
      )
    );

    const byCategory = new Map<string, ServiceExampleProject[]>();

    if (categoryIds.length > 0) {
      const supabase = await createClient();
      const results = await Promise.all(
        categoryIds.map(async (catId) => {
          const { data, error } = await supabase
            .from("projects")
            .select("id, title, slug")
            .eq("status", "published")
            .eq("category_id", catId)
            .order("sort_order", { ascending: true })
            .order("published_at", { ascending: false, nullsFirst: false })
            .limit(3);

          return { catId, data, error };
        })
      );

      for (const { catId, data, error } of results) {
        if (error) {
          console.error(
            `Failed to load example projects for category ${catId}:`,
            error.message
          );
          continue;
        }
        if (data && data.length > 0) {
          byCategory.set(catId, data as ServiceExampleProject[]);
        }
      }
    }

    return services.map((service) => ({
      ...service,
      example_projects: service.related_category_id
        ? byCategory.get(service.related_category_id) ?? []
        : [],
    }));
  }
);

export const getActivePricingPackages = cache(
  async (limit?: number): Promise<PricingPackageRow[]> => {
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
);

export const getPublishedTestimonials = cache(
  async (limit?: number): Promise<TestimonialRow[]> => {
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
);
