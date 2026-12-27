import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "আর্কিটেকচার পোর্টফোলিও",
    template: "%s | আর্কিটেকচার পোর্টফোলিও",
  },
  description:
    "আর্কিটেকচারাল ডিজাইন এবং ৩ডি ভিজ্যুয়ালাইজেশন পোর্টফোলিও ওয়েবসাইট।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" className={hindSiliguri.variable}>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
