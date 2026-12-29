import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminTestimonials } from "@/lib/queries/admin-testimonials";
import { getAdminT } from "@/lib/i18n/admin-server";
import { TestimonialManager } from "@/components/admin/testimonial-manager";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.testimonials.pageTitle };
}

export default async function AdminTestimonialsPage() {
  const [, testimonials, { t }] = await Promise.all([
    requireAdmin(),
    getAdminTestimonials(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.testimonials.heading(testimonials.length)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.testimonials.subtitle}</p>
      </div>
      <TestimonialManager initialTestimonials={testimonials} />
    </div>
  );
}
