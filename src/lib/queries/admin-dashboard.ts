import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export interface AdminDashboardStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  initialViewsTotal: number;
  realViewsTotal: number;
  totalViewsDisplayed: number;
  totalComments: number;
  pendingComments: number;
  approvedRatingsCount: number;
  realAvgRating: number | null;
  initialBaselineRating: number;
  totalServices: number;
  activeServices: number;
  totalPackages: number;
  activePackages: number;
  unreadMessages: number;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await requireAdmin();
  const supabase = await createClient();

  const [
    projectsRes,
    totalCommentsRes,
    pendingCommentsRes,
    approvedRatingsRes,
    servicesRes,
    packagesRes,
    unreadMessagesRes,
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("status, initial_view_count, actual_view_count, initial_rating"),
    supabase
      .from("project_comments")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("project_comments")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("project_ratings")
      .select("rating")
      .eq("status", "approved"),
    supabase.from("services").select("is_active"),
    supabase.from("pricing_packages").select("is_active"),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "unread"),
  ]);

  const firstError =
    projectsRes.error ??
    totalCommentsRes.error ??
    pendingCommentsRes.error ??
    approvedRatingsRes.error ??
    servicesRes.error ??
    packagesRes.error ??
    unreadMessagesRes.error;

  if (firstError) {
    throw new Error(`Failed to load dashboard metrics: ${firstError.message}`);
  }

  const projects = projectsRes.data ?? [];
  const totalProjects = projects.length;
  const publishedProjects = projects.filter(
    (p) => p.status === "published"
  ).length;
  const draftProjects = totalProjects - publishedProjects;
  const initialViewsTotal = projects.reduce(
    (sum, p) => sum + Number(p.initial_view_count ?? 0),
    0
  );
  const realViewsTotal = projects.reduce(
    (sum, p) => sum + Number(p.actual_view_count ?? 0),
    0
  );
  const initialBaselineRating =
    projects.length > 0
      ? Number(
          (
            projects.reduce(
              (sum, p) => sum + Number(p.initial_rating ?? 4.75),
              0
            ) / projects.length
          ).toFixed(2)
        )
      : 4.75;

  const approvedRatings = approvedRatingsRes.data ?? [];
  const approvedRatingsCount = approvedRatings.length;
  const realAvgRating =
    approvedRatingsCount > 0
      ? Number(
          (
            approvedRatings.reduce((sum, r) => sum + Number(r.rating ?? 0), 0) /
            approvedRatingsCount
          ).toFixed(2)
        )
      : null;

  const services = servicesRes.data ?? [];
  const packages = packagesRes.data ?? [];

  return {
    totalProjects,
    publishedProjects,
    draftProjects,
    initialViewsTotal,
    realViewsTotal,
    totalViewsDisplayed: initialViewsTotal + realViewsTotal,
    totalComments: totalCommentsRes.count ?? 0,
    pendingComments: pendingCommentsRes.count ?? 0,
    approvedRatingsCount,
    realAvgRating,
    initialBaselineRating,
    totalServices: services.length,
    activeServices: services.filter((s) => s.is_active).length,
    totalPackages: packages.length,
    activePackages: packages.filter((p) => p.is_active).length,
    unreadMessages: unreadMessagesRes.count ?? 0,
  };
}
