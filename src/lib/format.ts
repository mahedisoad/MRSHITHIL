import type { ThemeColors } from "@/types/database";

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_THEME_COLORS: ThemeColors = {
  primary: "#284b63",
  accent: "#3c6e71",
  dark: "#353535",
  muted: "#d9d9d9",
};

/**
 * Validates theme_colors from site_settings and returns safe CSS variable
 * overrides. Falls back to default palette values when a color is invalid.
 */
export function resolveThemeColors(
  raw: Partial<ThemeColors> | null | undefined
): ThemeColors {
  return {
    primary:
      typeof raw?.primary === "string" && HEX_COLOR_RE.test(raw.primary)
        ? raw.primary
        : DEFAULT_THEME_COLORS.primary,
    accent:
      typeof raw?.accent === "string" && HEX_COLOR_RE.test(raw.accent)
        ? raw.accent
        : DEFAULT_THEME_COLORS.accent,
    dark:
      typeof raw?.dark === "string" && HEX_COLOR_RE.test(raw.dark)
        ? raw.dark
        : DEFAULT_THEME_COLORS.dark,
    muted:
      typeof raw?.muted === "string" && HEX_COLOR_RE.test(raw.muted)
        ? raw.muted
        : DEFAULT_THEME_COLORS.muted,
  };
}

export function themeColorsToCssVars(colors: ThemeColors): React.CSSProperties {
  return {
    "--color-yale-blue": colors.primary,
    "--color-stormy-teal": colors.accent,
    "--color-graphite": colors.dark,
    "--color-dust-grey": colors.muted,
  } as React.CSSProperties;
}

/**
 * Formats a numeric amount in Bangladeshi Taka (৳).
 */
export function formatBdt(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  return `৳ ${new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 0,
  }).format(safeAmount)}`;
}

/**
 * Formats a count using Bengali digits.
 */
export function formatBnNumber(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return new Intl.NumberFormat("bn-BD").format(safeValue);
}

/**
 * Allows only http: and https: external URLs to prevent javascript: XSS.
 */
export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
