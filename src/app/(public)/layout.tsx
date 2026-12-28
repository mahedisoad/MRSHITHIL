import type { Metadata } from "next";
import { PublicHeader } from "@/components/public/header";
import { PublicFooter } from "@/components/public/footer";
import { WhatsAppButton } from "@/components/public/whatsapp-button";
import { getSiteSettings } from "@/lib/queries/public";
import { resolveThemeColors, themeColorsToCssVars } from "@/lib/format";

// Reflect database changes immediately without requiring a rebuild.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  return {
    title: {
      default: settings.seo_title || settings.site_name,
      template: `%s | ${settings.site_name}`,
    },
    description: settings.seo_description,
    openGraph: {
      title: settings.seo_title || settings.site_name,
      description: settings.seo_description,
      type: "website",
      locale: "bn_BD",
      ...(settings.hero_image_url ? { images: [settings.hero_image_url] } : {}),
    },
    ...(settings.favicon_url
      ? { icons: { icon: settings.favicon_url } }
      : {}),
  };
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const themeColors = resolveThemeColors(settings.theme_colors);

  return (
    <div
      style={themeColorsToCssVars(themeColors)}
      className="flex min-h-screen flex-col bg-canvas text-ink"
    >
      <PublicHeader
        siteName={settings.site_name}
        logoUrl={settings.logo_url}
        navLabels={settings.nav_labels}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} />
      <WhatsAppButton phoneNumber={settings.whatsapp_number} />
    </div>
  );
}
