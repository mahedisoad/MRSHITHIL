import Link from "next/link";
import { Compass } from "lucide-react";
import { Container } from "@/components/ui/container";

const footerLinks = [
  { href: "/", label: "হোম" },
  { href: "/projects", label: "প্রজেক্ট" },
  { href: "/services", label: "সেবা" },
  { href: "/pricing", label: "মূল্য তালিকা" },
  { href: "/about", label: "আমার সম্পর্কে" },
  { href: "/contact", label: "যোগাযোগ" },
];

export interface PublicFooterProps {
  siteName?: string;
}

export function PublicFooter({
  siteName = "আর্কিটেকচার পোর্টফোলিও",
}: PublicFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-graphite bg-graphite text-white">
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-white/25 bg-white/10 text-white">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold">{siteName}</span>
            </Link>
            <p className="max-w-sm text-sm text-white/80">
              আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন সেবা। ফুটারের বিবরণ ও
              যোগাযোগের তথ্য অ্যাডমিন ড্যাশবোর্ড থেকে পরিবর্তন করা যাবে।
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">দ্রুত লিংক</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-white/80">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">যোগাযোগ ও সোশ্যাল</h3>
            <p className="mt-4 text-sm text-white/80">
              ইমেইল, ফোন নম্বর, হোয়াটসঅ্যাপ ও সোশ্যাল প্রোফাইল লিংকগুলো পরবর্তী
              ধাপে ডাটাবেজ ও অ্যাডমিন প্যানেল থেকে যুক্ত হবে।
            </p>
            <div className="mt-4">
              <Link
                href="/contact"
                className="text-sm font-medium text-white underline decoration-stormy-teal underline-offset-4 transition-colors hover:text-dust-grey"
              >
                যোগাযোগ পেজে যান →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row sm:items-center">
          <p>© {year} {siteName}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>কপিরাইট টেক্সট অ্যাডমিন থেকে সম্পাদনাযোগ্য</p>
        </div>
      </Container>
    </footer>
  );
}
