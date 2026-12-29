"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import {
  saveAboutSettingsAction,
  saveBrandSettingsAction,
  saveContactSettingsAction,
  saveFooterSeoSettingsAction,
  saveHeroSettingsAction,
  saveHomepageSectionsAction,
  saveNavLabelsAction,
  saveThemeColorsAction,
  type SettingsActionState,
} from "@/app/admin/settings/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { SingleImagePicker } from "@/components/admin/single-image-picker";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { contrastRatio, DEFAULT_THEME_COLORS, resolveThemeColors } from "@/lib/format";
import type {
  HomepageSectionConfig,
  SiteSettingsRow,
  SocialLinkItem,
  ThemeColors,
} from "@/types/database";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function SectionSaveButton({
  saving,
  disabled,
  label,
  savingLabel,
}: {
  saving: boolean;
  disabled?: boolean;
  label: string;
  savingLabel: string;
}) {
  return (
    <Button type="submit" variant="primary" size="md" disabled={saving || disabled}>
      {saving ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          {savingLabel}
        </>
      ) : (
        <>
          <Save className="h-4 w-4" aria-hidden="true" />
          {label}
        </>
      )}
    </Button>
  );
}

export function SettingsForm({ settings }: { settings: SiteSettingsRow }) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const runSave = async (
    setBusy: (v: boolean) => void,
    fn: () => Promise<SettingsActionState>
  ) => {
    setBusy(true);
    try {
      const res = await fn();
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    } catch {
      toast.error(t.settings.messages.saveError);
    } finally {
      setBusy(false);
    }
  };

  // 1. Brand
  const [siteName, setSiteName] = useState(settings.site_name);
  const [ownerName, setOwnerName] = useState(settings.owner_name);
  const [logoUrl, setLogoUrl] = useState<string | null>(settings.logo_url);
  const [faviconUrl, setFaviconUrl] = useState<string | null>(settings.favicon_url);
  const [brandUploading, setBrandUploading] = useState(0);
  const [savingBrand, setSavingBrand] = useState(false);

  // 2. Hero
  const [heroHeading, setHeroHeading] = useState(settings.hero_heading);
  const [heroDescription, setHeroDescription] = useState(settings.hero_description);
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(settings.hero_image_url);
  const [experienceText, setExperienceText] = useState(settings.experience_text);
  const [headline, setHeadline] = useState(settings.headline);
  const [heroUploading, setHeroUploading] = useState(false);
  const [savingHero, setSavingHero] = useState(false);

  // 3. About
  const [aboutBio, setAboutBio] = useState(settings.about_bio);
  const [aboutBackground, setAboutBackground] = useState(settings.about_background);
  const [aboutApproach, setAboutApproach] = useState(settings.about_approach);
  const [skillsText, setSkillsText] = useState((settings.skills ?? []).join("\n"));
  const [location, setLocation] = useState(settings.location);
  const [availability, setAvailability] = useState(settings.availability);
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(settings.profile_image_url);
  const [aboutUploading, setAboutUploading] = useState(false);
  const [savingAbout, setSavingAbout] = useState(false);

  // 4. Contact & Social
  const [email, setEmail] = useState(settings.email ?? "");
  const [phone, setPhone] = useState(settings.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp_number ?? "");
  const [behanceUrl, setBehanceUrl] = useState(settings.behance_url ?? "");
  const [fiverrUrl, setFiverrUrl] = useState(settings.fiverr_url ?? "");
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(
    settings.social_links ?? []
  );
  const [savingContact, setSavingContact] = useState(false);

  // 5. Navigation Labels
  const [navLabels, setNavLabels] = useState<Record<string, string>>({
    home: settings.nav_labels?.home ?? "",
    projects: settings.nav_labels?.projects ?? "",
    services: settings.nav_labels?.services ?? "",
    pricing: settings.nav_labels?.pricing ?? "",
    about: settings.nav_labels?.about ?? "",
    contact: settings.nav_labels?.contact ?? "",
  });
  const [savingNav, setSavingNav] = useState(false);

  // 6. Homepage Sections
  const defaultSectionOrder: HomepageSectionConfig["key"][] = [
    "hero",
    "projects",
    "services",
    "pricing",
    "about",
    "testimonials",
    "contact_cta",
  ];
  const [sections, setSections] = useState<HomepageSectionConfig[]>(() => {
    const existing = new Map(
      (settings.homepage_sections ?? []).map((s) => [s.key, s.enabled])
    );
    return defaultSectionOrder.map((key) => ({
      key,
      enabled: existing.has(key) ? Boolean(existing.get(key)) : true,
    }));
  });
  const [savingSections, setSavingSections] = useState(false);

  // 7. Footer & SEO
  const [footerText, setFooterText] = useState(settings.footer_text);
  const [copyrightText, setCopyrightText] = useState(settings.copyright_text);
  const [seoTitle, setSeoTitle] = useState(settings.seo_title);
  const [seoDescription, setSeoDescription] = useState(settings.seo_description);
  const [savingFooter, setSavingFooter] = useState(false);

  // 8. Theme Colors
  const [themeColors, setThemeColors] = useState<ThemeColors>(() =>
    resolveThemeColors(settings.theme_colors)
  );
  const [savingTheme, setSavingTheme] = useState(false);

  const hasInvalidColor = (["primary", "accent", "dark", "muted"] as const).some(
    (k) => !HEX_RE.test(themeColors[k])
  );
  const contrastWarnings: string[] = [];
  const primaryWhite = contrastRatio(themeColors.primary);
  if (primaryWhite !== null && primaryWhite < 4.5) {
    contrastWarnings.push(
      t.settings.theme.contrastWarningItem(
        t.settings.theme.pairs.primaryWhite,
        primaryWhite.toFixed(2)
      )
    );
  }
  const accentWhite = contrastRatio(themeColors.accent);
  if (accentWhite !== null && accentWhite < 4.5) {
    contrastWarnings.push(
      t.settings.theme.contrastWarningItem(
        t.settings.theme.pairs.accentWhite,
        accentWhite.toFixed(2)
      )
    );
  }
  const darkWhite = contrastRatio(themeColors.dark);
  if (darkWhite !== null && darkWhite < 4.5) {
    contrastWarnings.push(
      t.settings.theme.contrastWarningItem(
        t.settings.theme.pairs.darkWhite,
        darkWhite.toFixed(2)
      )
    );
  }
  const darkMuted = contrastRatio(themeColors.dark, themeColors.muted);
  if (darkMuted !== null && darkMuted < 4.5) {
    contrastWarnings.push(
      t.settings.theme.contrastWarningItem(
        t.settings.theme.pairs.darkMuted,
        darkMuted.toFixed(2)
      )
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Brand & Identity */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.brand}</h3>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingBrand, () =>
              saveBrandSettingsAction({
                site_name: siteName,
                owner_name: ownerName,
                logo_url: logoUrl,
                favicon_url: faviconUrl,
              })
            );
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-site-name" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.brand.siteName}
              </label>
              <Input
                id="st-site-name"
                required
                maxLength={160}
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                disabled={savingBrand}
              />
            </div>
            <div>
              <label htmlFor="st-owner-name" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.brand.ownerName}
              </label>
              <Input
                id="st-owner-name"
                required
                maxLength={160}
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                disabled={savingBrand}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-medium text-graphite">{t.settings.brand.logo}</p>
              <SingleImagePicker
                imageUrl={logoUrl}
                thumbUrl={logoUrl}
                disabled={savingBrand}
                onUploadingChange={(u) => setBrandUploading((n) => n + (u ? 1 : -1))}
                onChange={(next) => setLogoUrl(next.imageUrl)}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-graphite">{t.settings.brand.favicon}</p>
              <SingleImagePicker
                imageUrl={faviconUrl}
                thumbUrl={faviconUrl}
                disabled={savingBrand}
                onUploadingChange={(u) => setBrandUploading((n) => n + (u ? 1 : -1))}
                onChange={(next) => setFaviconUrl(next.imageUrl)}
              />
            </div>
          </div>

          <SectionSaveButton
            saving={savingBrand}
            disabled={brandUploading > 0}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 2. Hero */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.hero}</h3>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingHero, () =>
              saveHeroSettingsAction({
                hero_heading: heroHeading,
                hero_description: heroDescription,
                hero_image_url: heroImageUrl,
                experience_text: experienceText,
                headline,
              })
            );
          }}
        >
          <div>
            <label htmlFor="st-hero-heading" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.settings.hero.heading}
            </label>
            <Input
              id="st-hero-heading"
              maxLength={300}
              value={heroHeading}
              onChange={(e) => setHeroHeading(e.target.value)}
              disabled={savingHero}
            />
          </div>
          <div>
            <label htmlFor="st-hero-desc" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.settings.hero.description}
            </label>
            <Textarea
              id="st-hero-desc"
              maxLength={1200}
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              disabled={savingHero}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-exp" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.hero.experience}
              </label>
              <Input
                id="st-exp"
                maxLength={160}
                value={experienceText}
                onChange={(e) => setExperienceText(e.target.value)}
                disabled={savingHero}
              />
            </div>
            <div>
              <label htmlFor="st-headline" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.hero.headline}
              </label>
              <Input
                id="st-headline"
                maxLength={240}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                disabled={savingHero}
              />
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-graphite">{t.settings.hero.image}</p>
            <SingleImagePicker
              imageUrl={heroImageUrl}
              thumbUrl={heroImageUrl}
              disabled={savingHero}
              onUploadingChange={setHeroUploading}
              onChange={(next) => setHeroImageUrl(next.imageUrl)}
            />
          </div>
          <SectionSaveButton
            saving={savingHero}
            disabled={heroUploading}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 3. About */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.about}</h3>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingAbout, () =>
              saveAboutSettingsAction({
                about_bio: aboutBio,
                about_background: aboutBackground,
                about_approach: aboutApproach,
                skills: skillsText.split("\n"),
                location,
                availability,
                profile_image_url: profileImageUrl,
              })
            );
          }}
        >
          <div>
            <label htmlFor="st-bio" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.settings.about.bio}
            </label>
            <Textarea
              id="st-bio"
              maxLength={4000}
              value={aboutBio}
              onChange={(e) => setAboutBio(e.target.value)}
              disabled={savingAbout}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-bg" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.about.background}
              </label>
              <Textarea
                id="st-bg"
                maxLength={4000}
                value={aboutBackground}
                onChange={(e) => setAboutBackground(e.target.value)}
                disabled={savingAbout}
              />
            </div>
            <div>
              <label htmlFor="st-approach" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.about.approach}
              </label>
              <Textarea
                id="st-approach"
                maxLength={4000}
                value={aboutApproach}
                onChange={(e) => setAboutApproach(e.target.value)}
                disabled={savingAbout}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-location" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.about.location}
              </label>
              <Input
                id="st-location"
                maxLength={200}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={savingAbout}
              />
            </div>
            <div>
              <label htmlFor="st-avail" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.about.availability}
              </label>
              <Input
                id="st-avail"
                maxLength={200}
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                disabled={savingAbout}
              />
            </div>
          </div>
          <div>
            <label htmlFor="st-skills" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.settings.about.skills}
            </label>
            <Textarea
              id="st-skills"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              disabled={savingAbout}
            />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-graphite">{t.settings.about.profileImage}</p>
            <SingleImagePicker
              imageUrl={profileImageUrl}
              thumbUrl={profileImageUrl}
              disabled={savingAbout}
              onUploadingChange={setAboutUploading}
              onChange={(next) => setProfileImageUrl(next.imageUrl)}
            />
          </div>
          <SectionSaveButton
            saving={savingAbout}
            disabled={aboutUploading}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 4. Contact & Social Links */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.contact}</h3>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingContact, () =>
              saveContactSettingsAction({
                email,
                phone,
                whatsapp_number: whatsapp,
                behance_url: behanceUrl,
                fiverr_url: fiverrUrl,
                social_links: socialLinks,
              })
            );
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="st-email" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.contact.email}
              </label>
              <Input
                id="st-email"
                type="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={savingContact}
              />
            </div>
            <div>
              <label htmlFor="st-phone" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.contact.phone}
              </label>
              <Input
                id="st-phone"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={savingContact}
              />
            </div>
            <div>
              <label htmlFor="st-wa" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.contact.whatsapp}
              </label>
              <Input
                id="st-wa"
                maxLength={30}
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+8801712345678"
                disabled={savingContact}
              />
              <p className="mt-1 text-xs text-ink-muted">{t.settings.contact.whatsappHelp}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-behance" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.contact.behance}
              </label>
              <Input
                id="st-behance"
                type="url"
                maxLength={1000}
                value={behanceUrl}
                onChange={(e) => setBehanceUrl(e.target.value)}
                placeholder="https://www.behance.net/..."
                disabled={savingContact}
              />
            </div>
            <div>
              <label htmlFor="st-fiverr" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.contact.fiverr}
              </label>
              <Input
                id="st-fiverr"
                type="url"
                maxLength={1000}
                value={fiverrUrl}
                onChange={(e) => setFiverrUrl(e.target.value)}
                placeholder="https://www.fiverr.com/..."
                disabled={savingContact}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-graphite">{t.settings.contact.socialLinks}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={savingContact}
                onClick={() => setSocialLinks((prev) => [...prev, { label: "", url: "" }])}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t.settings.contact.addSocial}
              </Button>
            </div>
            {socialLinks.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr_auto]">
                <Input
                  value={item.label}
                  disabled={savingContact}
                  maxLength={80}
                  placeholder={t.settings.contact.socialLabelPlaceholder}
                  onChange={(e) =>
                    setSocialLinks((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row))
                    )
                  }
                />
                <Input
                  type="url"
                  value={item.url}
                  disabled={savingContact}
                  maxLength={1000}
                  placeholder={t.settings.contact.socialUrlPlaceholder}
                  onChange={(e) =>
                    setSocialLinks((prev) =>
                      prev.map((row, i) => (i === idx ? { ...row, url: e.target.value } : row))
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={savingContact}
                  aria-label={t.settings.contact.removeSocial}
                  onClick={() => setSocialLinks((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-danger hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          <SectionSaveButton
            saving={savingContact}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 5. Navigation Labels */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.nav}</h3>
        <p className="mt-1 text-xs text-ink-muted">{t.settings.nav.help}</p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingNav, () => saveNavLabelsAction(navLabels));
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ["home", t.settings.nav.home],
                ["projects", t.settings.nav.projects],
                ["services", t.settings.nav.services],
                ["pricing", t.settings.nav.pricing],
                ["about", t.settings.nav.about],
                ["contact", t.settings.nav.contact],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`st-nav-${key}`} className="mb-1.5 block text-sm font-medium text-graphite">
                  {label}
                </label>
                <Input
                  id={`st-nav-${key}`}
                  maxLength={40}
                  value={navLabels[key] ?? ""}
                  onChange={(e) =>
                    setNavLabels((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  disabled={savingNav}
                />
              </div>
            ))}
          </div>
          <SectionSaveButton
            saving={savingNav}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 6. Homepage Section Toggles */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.homepage}</h3>
        <p className="mt-1 text-xs text-ink-muted">{t.settings.homepage.help}</p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingSections, () => saveHomepageSectionsAction(sections));
          }}
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((section) => (
              <label
                key={section.key}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border border-dust-grey px-3.5 py-2.5 text-sm text-graphite hover:border-stormy-teal"
              >
                <input
                  type="checkbox"
                  checked={section.enabled}
                  disabled={savingSections}
                  onChange={(e) =>
                    setSections((prev) =>
                      prev.map((row) =>
                        row.key === section.key ? { ...row, enabled: e.target.checked } : row
                      )
                    )
                  }
                  className="h-4 w-4 rounded border-border-strong text-yale-blue"
                />
                <span>{t.settings.homepage.labels[section.key]}</span>
              </label>
            ))}
          </div>
          <SectionSaveButton
            saving={savingSections}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 7. Footer & SEO */}
      <Card className="border-dust-grey bg-white p-6">
        <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.footer}</h3>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingFooter, () =>
              saveFooterSeoSettingsAction({
                footer_text: footerText,
                copyright_text: copyrightText,
                seo_title: seoTitle,
                seo_description: seoDescription,
              })
            );
          }}
        >
          <div>
            <label htmlFor="st-footer-text" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.settings.footer.footerText}
            </label>
            <Textarea
              id="st-footer-text"
              maxLength={1000}
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              disabled={savingFooter}
            />
          </div>
          <div>
            <label htmlFor="st-copy" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.settings.footer.copyrightText}
            </label>
            <Input
              id="st-copy"
              maxLength={300}
              value={copyrightText}
              onChange={(e) => setCopyrightText(e.target.value)}
              disabled={savingFooter}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="st-seo-title" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.footer.seoTitle}
              </label>
              <Input
                id="st-seo-title"
                maxLength={160}
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                disabled={savingFooter}
              />
            </div>
            <div>
              <label htmlFor="st-seo-desc" className="mb-1.5 block text-sm font-medium text-graphite">
                {t.settings.footer.seoDescription}
              </label>
              <Textarea
                id="st-seo-desc"
                maxLength={500}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                disabled={savingFooter}
              />
            </div>
          </div>
          <SectionSaveButton
            saving={savingFooter}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>

      {/* 8. Theme Colors */}
      <Card className="border-dust-grey bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-graphite">{t.settings.sections.theme}</h3>
            <p className="mt-1 text-xs text-ink-muted">{t.settings.theme.help}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={savingTheme}
            onClick={() => setThemeColors({ ...DEFAULT_THEME_COLORS })}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.settings.theme.resetBtn}
          </Button>
        </div>

        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void runSave(setSavingTheme, () => saveThemeColorsAction(themeColors));
          }}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["primary", t.settings.theme.primary],
                ["accent", t.settings.theme.accent],
                ["dark", t.settings.theme.dark],
                ["muted", t.settings.theme.muted],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <label htmlFor={`st-color-${key}`} className="block text-xs font-medium text-graphite">
                  {label}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={label}
                    value={HEX_RE.test(themeColors[key]) ? themeColors[key] : DEFAULT_THEME_COLORS[key]}
                    disabled={savingTheme}
                    onChange={(e) =>
                      setThemeColors((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="h-10 w-12 cursor-pointer rounded-[var(--radius-sm)] border border-border-strong bg-white p-1"
                  />
                  <Input
                    id={`st-color-${key}`}
                    value={themeColors[key]}
                    maxLength={7}
                    disabled={savingTheme}
                    onChange={(e) =>
                      setThemeColors((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                  />
                </div>
              </div>
            ))}
          </div>

          {hasInvalidColor ? (
            <div className="rounded-[var(--radius-sm)] border border-danger/40 bg-danger/5 p-3 text-xs text-danger">
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.settings.validation.invalidHex}
              </p>
            </div>
          ) : contrastWarnings.length > 0 ? (
            <div className="rounded-[var(--radius-sm)] border border-danger/40 bg-danger/5 p-3 text-xs text-danger">
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.settings.theme.contrastWarningTitle}
              </p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                {contrastWarnings.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="flex items-center gap-1.5 text-xs text-stormy-teal">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t.settings.theme.contrastOk}
            </p>
          )}

          <SectionSaveButton
            saving={savingTheme}
            label={t.settings.saveSection}
            savingLabel={t.common.saving}
          />
        </form>
      </Card>
    </div>
  );
}
