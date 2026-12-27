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
          description="আপনার প্রজেক্টের প্রয়োজন অনুযায়ী সাজানো ডিজাইন ও রেন্ডারিং প্যাকেজ।"
        />
        <Card className="mt-10 border-dashed p-12 text-center">
          <p className="text-base font-medium text-ink">
            প্যাকেজ ও মূল্য তালিকা শীঘ্রই যুক্ত করা হবে
          </p>
        </Card>
      </Container>
    </section>
  );
}
