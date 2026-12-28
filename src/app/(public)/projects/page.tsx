import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { ProjectCard } from "@/components/public/project-card";
import { getPublishedProjects } from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "প্রজেক্টসমূহ",
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="পোর্টফোলিও"
          title="প্রজেক্টসমূহ"
          description="নির্বাচিত আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন কাজগুলোর সংগ্রহ।"
        />

        {projects.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <Card className="mt-10 border-dashed border-dust-grey bg-white p-12 text-center">
            <p className="text-base font-medium text-graphite">
              নতুন প্রজেক্ট শীঘ্রই যুক্ত করা হবে
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              সম্পন্ন কাজ ও গ্যালারি ছবি দেখতে কিছুদিন পর আবার ভিজিট করুন।
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
