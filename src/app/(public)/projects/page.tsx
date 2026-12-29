import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { ProjectsBrowser } from "@/components/public/projects-browser";
import {
  getProjectCategories,
  getPublishedProjects,
} from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "প্রজেক্টসমূহ",
};

export default async function ProjectsPage() {
  const [projects, categories] = await Promise.all([
    getPublishedProjects(),
    getProjectCategories(),
  ]);

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="পোর্টফোলিও"
          title="প্রজেক্টসমূহ"
          description="নির্বাচিত আর্কিটেকচারাল ডিজাইন ও 3D ভিজ্যুয়ালাইজেশন কাজগুলোর সংগ্রহ।"
        />

        <div className="mt-10">
          {projects.length > 0 ? (
            <ProjectsBrowser projects={projects} categories={categories} />
          ) : (
            <Card className="border-dashed border-dust-grey bg-white p-12 text-center">
              <p className="text-base font-medium text-graphite">
                নতুন প্রজেক্ট শীঘ্রই যুক্ত করা হবে
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                সম্পন্ন কাজ ও গ্যালারি ছবি দেখতে কিছুদিন পর আবার ভিজিট করুন।
              </p>
            </Card>
          )}
        </div>
      </Container>
    </section>
  );
}
