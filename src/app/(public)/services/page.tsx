import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "সেবাসমূহ",
};

export default function ServicesPage() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="সেবা"
          title="প্রদানকৃত সেবাসমূহ"
          description="আবাসিক ও বাণিজ্যিক স্থাপনার জন্য নকশা ও ৩ডি ভিজ্যুয়ালাইজেশন সেবা।"
        />
        <Card className="mt-10 border-dashed p-12 text-center">
          <p className="text-base font-medium text-ink">
            সেবার বিস্তারিত তালিকা শীঘ্রই যুক্ত করা হবে
          </p>
        </Card>
      </Container>
    </section>
  );
}
