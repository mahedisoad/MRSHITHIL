const ENGLISH_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidEnglishSlug(slug: string): boolean {
  return ENGLISH_SLUG_RE.test(slug);
}

/**
 * Generates a clean lowercase English URL slug from ASCII text.
 * Returns empty string if input has no ASCII alphanumeric characters.
 */
export function toEnglishSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 120);
}
