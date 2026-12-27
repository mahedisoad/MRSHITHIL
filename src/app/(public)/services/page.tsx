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
          description="সেবা যোগ, সম্পাদনা, সক্রিয়/নিষ্ক্রিয় এবং প্রদর্শনের ক্রম ফেজ ৫-এ ডাটাবেজের সাথে যুক্ত হবে।"
        />
        <Card className="mt-10 border-dashed p-12 text-center">
          <p className="text-base font-medium text-ink">
            সেবার তালিকা ফেজ ৫-এ ডাটাবেজ থেকে লোড হবে
          </p>
        </Card>
      </Container>
    </section>
  );
}
