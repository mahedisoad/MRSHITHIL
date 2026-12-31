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

function collectClientIssues(
  page: Page,
  options?: { allowExpected404?: boolean }
) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const cspViolations: string[] = [];
  const serverErrors: string[] = [];

  page.on("response", (res) => {
    if (res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (/content security policy/i.test(text)) {
        cspViolations.push(text);
      }
      if (
        options?.allowExpected404 &&
        /Failed to load resource: the server responded with a status of 404/i.test(
          text
        )
      ) {
        return;
      }
      consoleErrors.push(text);
    }
  });

  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  return { consoleErrors, pageErrors, cspViolations, serverErrors };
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
        const res = await page.goto(route.path, { waitUntil: "load" });
        expect(res?.status(), `${route.path} HTTP status`).toBe(200);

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

      expect(issues.serverErrors, "HTTP 5xx responses").toEqual([]);
      expect(issues.pageErrors, "uncaught page errors").toEqual([]);
      expect(issues.cspViolations, "CSP violations").toEqual([]);
      expect(issues.consoleErrors, "console errors").toEqual([]);
    });
  }

  test("mobile navigation menu opens and closes cleanly at 375x812", async ({
    page,
  }) => {
    const issues = collectClientIssues(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/", { waitUntil: "load" });

    const menuButton = page.locator("header button[aria-expanded]").first();
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "mobile-menu-open-375.png"),
    });

    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "false");

    expect(issues.serverErrors, "HTTP 5xx responses").toEqual([]);
    expect(issues.pageErrors, "uncaught page errors").toEqual([]);
    expect(issues.consoleErrors, "console errors").toEqual([]);
  });

  test("friendly Bengali 404 renders on /abc-xyz with working links and no server error", async ({
    page,
  }) => {
    const issues = collectClientIssues(page, { allowExpected404: true });
    await page.setViewportSize({ width: 1440, height: 900 });

    const res = await page.goto("/abc-xyz", { waitUntil: "load" });
    expect(res?.status()).toBe(404);
    await expect(page.getByText("পৃষ্ঠাটি পাওয়া যায়নি")).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "not-found-1440.png"),
    });

    // Verify "হোমপেজে ফিরে যান" link navigates cleanly to /
    const homeLink = page.getByRole("link", { name: "হোমপেজে ফিরে যান" });
    await expect(homeLink).toBeVisible();
    await homeLink.click();
    await page.waitForURL(/\/$/);
    await expect(page.locator("header")).toBeVisible();

    // Verify "প্রজেক্ট দেখুন" link navigates cleanly to /projects
    await page.goto("/abc-xyz", { waitUntil: "load" });
    const projectsLink = page.getByRole("link", { name: "প্রজেক্ট দেখুন" });
    await expect(projectsLink).toBeVisible();
    await projectsLink.click();
    await page.waitForURL(/\/projects$/);
    await expect(page.locator("header")).toBeVisible();

    expect(issues.serverErrors, "HTTP 5xx responses").toEqual([]);
    expect(issues.pageErrors, "uncaught page errors").toEqual([]);
    expect(issues.cspViolations, "CSP violations").toEqual([]);
    expect(issues.consoleErrors, "unexpected console errors").toEqual([]);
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
      await page.goto("/admin", { waitUntil: "load" });
      await expect(page).toHaveURL(/\/admin\/login/);

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `admin-login-${vp.name}.png`),
      });
    }

    await expect(
      page.getByRole("heading", { name: "অ্যাডমিন লগইন" })
    ).toBeVisible();
    await page.getByRole("button", { name: /English/i }).click();
    await expect(
      page.getByRole("heading", { name: "Admin Login" })
    ).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "admin-login-en-1440.png"),
    });

    await page.getByRole("button", { name: /বাংলা/i }).click();
    await expect(
      page.getByRole("heading", { name: "অ্যাডমিন লগইন" })
    ).toBeVisible();

    expect(issues.serverErrors, "HTTP 5xx responses").toEqual([]);
    expect(issues.pageErrors, "uncaught page errors").toEqual([]);
    expect(issues.cspViolations, "CSP violations").toEqual([]);
    expect(issues.consoleErrors, "console errors").toEqual([]);
  });

  test("contact page renders Turnstile widget reliably without CSP or console errors", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const issues = collectClientIssues(page);

    await page.goto("/contact", { waitUntil: "load" });
    await expect(page.locator("#contact-name")).toBeVisible();
    await expect(page.locator("#contact-message")).toBeVisible();

    // Reliably verify Turnstile rendered via the hidden response field
    // (works even when the Turnstile iframe lives inside a closed shadow DOM).
    const responseInput = page.locator('input[name="cf-turnstile-response"]');
    await expect(responseInput).toBeAttached({ timeout: 15_000 });
    await expect
      .poll(
        async () => (await responseInput.inputValue()).trim().length,
        {
          message:
            "Turnstile always-pass test key should populate cf-turnstile-response token",
          timeout: 15_000,
        }
      )
      .toBeGreaterThan(0);

    expect(issues.serverErrors, "HTTP 5xx responses").toEqual([]);
    expect(issues.cspViolations, "CSP violations on /contact").toEqual([]);
    expect(issues.pageErrors, "page errors on /contact").toEqual([]);
    expect(issues.consoleErrors, "console errors on /contact").toEqual([]);
  });
});
