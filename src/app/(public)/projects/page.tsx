import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "প্রজেক্টসমূহ",
};

export default function ProjectsPage() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="পোর্টফোলিও"
          title="প্রজেক্টসমূহ"
          description="নির্বাচিত আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন কাজগুলোর সংগ্রহ।"
        />
        <Card className="mt-10 border-dashed p-12 text-center">
          <p className="text-base font-medium text-ink">
            নতুন প্রজেক্ট শীঘ্রই যুক্ত করা হবে
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            সম্পন্ন কাজ ও গ্যালারি ছবি দেখতে কিছুদিন পর আবার ভিজিট করুন।
          </p>
        </Card>
      </Container>
    </section>
  );
}
