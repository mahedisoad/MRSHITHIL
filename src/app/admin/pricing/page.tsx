import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminPricingPackages } from "@/lib/queries/admin-pricing";
import { getAdminT } from "@/lib/i18n/admin-server";
import { PricingManager } from "@/components/admin/pricing-manager";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.pricing.pageTitle };
}

export default async function AdminPricingPage() {
  const [, packages, { t }] = await Promise.all([
    requireAdmin(),
    getAdminPricingPackages(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.pricing.heading(packages.length)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.pricing.subtitle}</p>
      </div>
      <PricingManager initialPackages={packages} />
    </div>
  );
}
