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

const PAGE_SIZE = 500;

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await requireAdmin();
  const supabase = await createClient();

  const [
    totalProjectsRes,
    publishedProjectsRes,
    totalCommentsRes,
    pendingCommentsRes,
    totalServicesRes,
    activeServicesRes,
    totalPackagesRes,
    activePackagesRes,
    unreadMessagesRes,
  ] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("project_comments")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("project_comments")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("services").select("id", { count: "exact", head: true }),
    supabase
      .from("services")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("pricing_packages")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("pricing_packages")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "unread"),
  ]);

  const countError =
    totalProjectsRes.error ??
    publishedProjectsRes.error ??
    totalCommentsRes.error ??
    pendingCommentsRes.error ??
    totalServicesRes.error ??
    activeServicesRes.error ??
    totalPackagesRes.error ??
    activePackagesRes.error ??
    unreadMessagesRes.error;

  if (countError) {
    throw new Error(`Failed to load dashboard metrics: ${countError.message}`);
  }

  // Paginate all projects in stable id order to compute exact view/baseline sums.
  let initialViewsTotal = 0;
  let realViewsTotal = 0;
  let baselineRatingSum = 0;
  let projectRowCount = 0;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("projects")
      .select("initial_view_count, actual_view_count, initial_rating")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) {
      throw new Error(`Failed to aggregate project metrics: ${error.message}`);
    }
    const batch = data ?? [];
    for (const p of batch) {
      initialViewsTotal += Number(p.initial_view_count ?? 0);
      realViewsTotal += Number(p.actual_view_count ?? 0);
      baselineRatingSum += Number(p.initial_rating ?? 4.75);
      projectRowCount += 1;
    }
    if (batch.length < PAGE_SIZE) break;
  }

  // Paginate all approved ratings in stable id order to compute exact average.
  let approvedRatingsCount = 0;
  let approvedRatingsSum = 0;
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("project_ratings")
      .select("rating")
      .eq("status", "approved")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) {
      throw new Error(`Failed to aggregate rating metrics: ${error.message}`);
    }
    const batch = data ?? [];
    for (const r of batch) {
      approvedRatingsSum += Number(r.rating ?? 0);
      approvedRatingsCount += 1;
    }
    if (batch.length < PAGE_SIZE) break;
  }

  const totalProjects = totalProjectsRes.count ?? 0;
  const publishedProjects = publishedProjectsRes.count ?? 0;
  const initialBaselineRating =
    projectRowCount > 0
      ? Number((baselineRatingSum / projectRowCount).toFixed(2))
      : 4.75;
  const realAvgRating =
    approvedRatingsCount > 0
      ? Number((approvedRatingsSum / approvedRatingsCount).toFixed(2))
      : null;

  return {
    totalProjects,
    publishedProjects,
    draftProjects: Math.max(0, totalProjects - publishedProjects),
    initialViewsTotal,
    realViewsTotal,
    totalViewsDisplayed: initialViewsTotal + realViewsTotal,
    totalComments: totalCommentsRes.count ?? 0,
    pendingComments: pendingCommentsRes.count ?? 0,
    approvedRatingsCount,
    realAvgRating,
    initialBaselineRating,
    totalServices: totalServicesRes.count ?? 0,
    activeServices: activeServicesRes.count ?? 0,
    totalPackages: totalPackagesRes.count ?? 0,
    activePackages: activePackagesRes.count ?? 0,
    unreadMessages: unreadMessagesRes.count ?? 0,
  };
}
