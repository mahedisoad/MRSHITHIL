import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { PricingPackageRow } from "@/types/database";

export async function getAdminPricingPackages(): Promise<PricingPackageRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pricing_packages")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to load pricing packages: ${error.message}`);
  }

  return ((data as PricingPackageRow[]) ?? []).map((pkg) => ({
    ...pkg,
    features: Array.isArray(pkg.features) ? pkg.features : [],
  }));
}
