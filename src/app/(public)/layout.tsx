import { PublicHeader } from "@/components/public/header";
import { PublicFooter } from "@/components/public/footer";
import { WhatsAppButton } from "@/components/public/whatsapp-button";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      {/* Number will come from DB site_settings in Phase 3/7 */}
      <WhatsAppButton phoneNumber={null} />
    </div>
  );
}
