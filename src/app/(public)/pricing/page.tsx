import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "মূল্য তালিকা",
};

export default function PricingPage() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="মূল্য তালিকা"
          title="ডিজাইন প্যাকেজসমূহ (৳)"
          description="প্যাকেজের মূল্য, বৈশিষ্ট্য, রিভিশন এবং ডেলিভারি সময় ফেজ ৫-এ অ্যাডমিন থেকে পরিচালিত হবে।"
        />
        <Card className="mt-10 border-dashed p-12 text-center">
          <p className="text-base font-medium text-ink">
            মূল্য প্যাকেজসমূহ ফেজ ৫-এ ডাটাবেজ থেকে লোড হবে
          </p>
        </Card>
      </Container>
    </section>
  );
}
