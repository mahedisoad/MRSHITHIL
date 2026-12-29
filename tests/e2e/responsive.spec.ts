import fs from "node:fs";
import path from "node:path";
import { test, expect, type Page } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

const PUBLIC_ROUTES = [
  { name: "home", path: "/" },
  { name: "projects", path: "/projects" },
  { name: "services", path: "/services" },
  { name: "pricing", path: "/pricing" },
  { name: "about", path: "/about" },
  { name: "contact", path: "/contact" },
] as const;

const SCREENSHOT_DIR = path.join(process.cwd(), "tests", "e2e", "screenshots");

function ensureScreenshotDir() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

function collectClientIssues(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const cspViolations: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (/content security policy/i.test(text)) {
        cspViolations.push(text);
      }
      consoleErrors.push(text);
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  return { consoleErrors, pageErrors, cspViolations };
}

test.describe("Phase 9 Responsive & Security QA", () => {
  test.beforeAll(() => {
    ensureScreenshotDir();
  });

  for (const vp of VIEWPORTS) {
    test(`public routes have zero horizontal overflow at ${vp.width}x${vp.height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const issues = collectClientIssues(page);

      for (const route of PUBLIC_ROUTES) {
        const res = await page.goto(route.path, { waitUntil: "domcontentloaded" });
        expect(res?.status(), `${route.path} HTTP status`).toBe(200);
        await page.waitForTimeout(800);

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(
          metrics.scrollWidth,
          `${route.path} overflow at ${vp.width}px`
        ).toBeLessThanOrEqual(metrics.clientWidth);

        if (route.name === "home" || route.name === "contact") {
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `${route.name}-${vp.name}.png`),
            fullPage: true,
          });
        }
      }

      expect(issues.pageErrors, "uncaught page errors").toEqual([]);
      expect(issues.cspViolations, "CSP violations").toEqual([]);
    });
  }

  test("mobile navigation menu opens and closes cleanly at 375x812", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const menuButton = page.locator(
      'header button[aria-expanded]'
    ).first();
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-menu-open-375.png"),
    });

    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  });

  test("friendly Bengali 404 renders on unknown URL", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const res = await page.goto("/does-not-exist-e2e", {
      waitUntil: "domcontentloaded",
    });
    expect(res?.status()).toBe(404);
    await expect(page.getByText("পৃষ্ঠাটি পাওয়া যায়নি")).toBeVisible();
    await expect(page.getByRole("link", { name: "হোমপেজে ফিরে যান" })).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "not-found-1440.png"),
    });
  });

  test("admin route redirects unauthenticated users and bn/en switch works on login", async ({
    page,
  }) => {
    const issues = collectClientIssues(page);

    for (const vp of [
      { name: "mobile-375", width: 375, height: 812 },
      { name: "desktop-1440", width: 1440, height: 900 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/admin", { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/admin\/login/);
      await page.waitForTimeout(500);

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `admin-login-${vp.name}.png`),
      });
    }

    // Switch to English and verify visible heading changes, then switch back to Bengali.
    await expect(page.getByRole("heading", { name: "অ্যাডমিন লগইন" })).toBeVisible();
    const enBtn = page.getByRole("button", { name: /English/i });
    await enBtn.click();
    await expect(page.getByRole("heading", { name: "Admin Login" })).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "admin-login-en-1440.png"),
    });

    const bnBtn = page.getByRole("button", { name: /বাংলা/i });
    await bnBtn.click();
    await expect(page.getByRole("heading", { name: "অ্যাডমিন লগইন" })).toBeVisible();

    expect(issues.pageErrors).toEqual([]);
    expect(issues.cspViolations).toEqual([]);
  });

  test("contact page loads Turnstile iframe without CSP errors", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const issues = collectClientIssues(page);

    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#contact-name")).toBeVisible();
    await expect(page.locator("#contact-message")).toBeVisible();

    // Give Cloudflare Turnstile test script a moment to inject its iframe.
    await page.waitForTimeout(2500);
    expect(issues.cspViolations, "CSP violations on /contact").toEqual([]);
    expect(issues.pageErrors, "page errors on /contact").toEqual([]);
  });
});
