import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "যোগাযোগ",
};

export default function ContactPage() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="যোগাযোগ"
          title="বার্তা পাঠান"
          description="আপনার প্রজেক্টের বিস্তারিত জানিয়ে আমাদের কাছে বার্তা পাঠান।"
        />
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Card className="p-6 sm:p-8 lg:col-span-7">
            <form className="space-y-5" aria-label="যোগাযোগ ফর্ম">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    নাম
                  </label>
                  <Input id="contact-name" placeholder="আপনার নাম লিখুন" disabled />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    ইমেইল
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="আপনার ইমেইল লিখুন"
                    disabled
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  বিষয়
                </label>
                <Input id="contact-subject" placeholder="বার্তার বিষয়" disabled />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  বার্তা
                </label>
                <Textarea
                  id="contact-message"
                  placeholder="আপনার প্রজেক্ট সম্পর্কে লিখুন..."
                  disabled
                />
              </div>
              <Button type="button" variant="primary" size="md" disabled>
                বার্তা পাঠান
              </Button>
            </form>
          </Card>

          <Card className="p-6 sm:p-8 lg:col-span-5">
            <h3 className="text-lg font-semibold text-ink">যোগাযোগের তথ্য</h3>
            <p className="mt-3 text-sm text-ink-muted">
              ইমেইল, ফোন নম্বর, হোয়াটসঅ্যাপ ও সোশ্যাল প্রোফাইলের তথ্য শীঘ্রই এখানে
              যুক্ত করা হবে।
            </p>
          </Card>
        </div>
      </Container>
    </section>
  );
}
