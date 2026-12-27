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
          description="ক্যাটাগরি ফিল্টার, সার্চ এবং ইংরেজি স্লাগযুক্ত প্রজেক্ট বিস্তারিত পেজ ফেজ ৪-এ যুক্ত হবে।"
        />
        <Card className="mt-10 border-dashed p-12 text-center">
          <p className="text-base font-medium text-ink">
            এখনো কোনো প্রজেক্ট যুক্ত করা হয়নি
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            অ্যাডমিন ড্যাশবোর্ড চালু হলে এখান থেকেই প্রজেক্ট ও গ্যালারি ছবি প্রকাশ করা
            যাবে।
          </p>
        </Card>
      </Container>
    </section>
  );
}
