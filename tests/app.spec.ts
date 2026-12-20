import { expect, test } from "@playwright/test";

import { dashboardData, laundryResearch, RESEARCH_SLUG } from "./fixtures";

test("dashboard moves from loading to ready and exposes both capability states", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route("**/api/dashboard", async (route) => {
    await gate;
    await route.fulfill({ json: dashboardData() });
  });

  await page.goto("/");
  await expect(page.getByText("Current docket")).toHaveCount(0);

  release();

  await expect(page.getByText("Current docket")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Open workspace" }).first(),
  ).toHaveAttribute("href", `/research/${RESEARCH_SLUG}`);

  const availableRow = page.locator("article", { hasText: "Business Process Discovery" });
  await expect(availableRow.getByText("Available now")).toBeVisible();

  const plannedRow = page.locator("article", { hasText: "Retail Floor Audit" });
  await expect(plannedRow.getByText("In the roadmap")).toBeVisible();
});

test("dashboard error can be retried into the ready state", async ({ page }) => {
  let fail = true;

  await page.route("**/api/dashboard", async (route) => {
    if (fail) {
      await route.fulfill({ status: 500, json: { error: "D1 unavailable" } });
      return;
    }
    await route.fulfill({ json: dashboardData() });
  });

  await page.goto("/");
  await expect(page.getByText("Could not load the workspace")).toBeVisible();
  await expect(page.getByText("Docket unavailable")).toBeVisible();

  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByText("Current docket")).toBeVisible();
  await expect(page.getByText("Could not load the workspace")).toHaveCount(0);
});

test("workspace edits, tab switching, and successful save", async ({ page }) => {
  let savedBody: Record<string, unknown> | null = null;
  let draft = laundryResearch();

  await page.route("**/api/researches/*", async (route) => {
    if (route.request().method() === "PUT") {
      savedBody = route.request().postDataJSON() as Record<string, unknown>;
      draft = savedBody as unknown as ReturnType<typeof laundryResearch>;
      await route.fulfill({ json: draft });
      return;
    }
    await route.fulfill({ json: draft });
  });

  await page.goto(`/research/${RESEARCH_SLUG}`);

  await expect(page.getByRole("heading", { level: 1, name: draft.research.title })).toBeVisible();
  const saveButton = page.getByRole("button", { name: "All changes saved" });
  await expect(saveButton).toBeDisabled();

  const businessName = page.getByLabel("Business name").first();
  await businessName.fill("Updated Laundry");
  await expect(page.getByText("Unsaved changes · Ctrl/⌘ + S")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();

  await page.getByRole("tab", { name: /Analysis/ }).click();
  await expect(page.getByText("Problems supported by evidence")).toBeVisible();
  await page.getByRole("tab", { name: /Plan & profile/ }).click();
  await expect(page.getByLabel("Business name").first()).toHaveValue("Updated Laundry");

  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page.getByRole("status")).toContainText("Saved at");
  await expect(page.getByRole("button", { name: "All changes saved" })).toBeDisabled();
  expect(savedBody).not.toBeNull();
  expect(
    (savedBody as unknown as { details?: { businessName?: string } }).details?.businessName,
  ).toBe("Updated Laundry");
});

test("workspace failed save keeps edits dirty and shows the error", async ({ page }) => {
  const draft = laundryResearch();

  await page.route("**/api/researches/*", async (route) => {
    if (route.request().method() === "PUT") {
      await route.fulfill({ status: 500, json: { error: "Save failed" } });
      return;
    }
    await route.fulfill({ json: draft });
  });

  await page.goto(`/research/${RESEARCH_SLUG}`);
  await page.getByLabel("Business name").first().fill("Still unsaved");
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page.getByText("Save failed", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save changes" })).toBeEnabled();
  await expect(page.getByLabel("Business name").first()).toHaveValue("Still unsaved");
});

test("workspace missing research renders an actionable error state", async ({ page }) => {
  await page.route("**/api/researches/*", async (route) => {
    await route.fulfill({ status: 404, json: { error: "Research not found" } });
  });

  await page.goto(`/research/${RESEARCH_SLUG}`);

  await expect(
    page.getByRole("heading", { level: 1, name: "Research workspace unavailable" }),
  ).toBeVisible();
  await expect(page.getByText("Research not found")).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute("href", "/");
});

test("mobile workspace has reachable section tabs and no page-level overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/api/researches/*", async (route) => {
    await route.fulfill({ json: laundryResearch() });
  });

  await page.goto(`/research/${RESEARCH_SLUG}`);

  const reportTab = page.getByRole("tab", { name: /Report/ });
  await reportTab.scrollIntoViewIfNeeded();
  await reportTab.click();
  await expect(page.getByText("Final research report outline")).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("auth validation, pending, and success states", async ({ page }) => {
  await page.goto("/login");

  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "Username and password are required.",
  );

  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route("**/api/auth/login", async (route) => {
    await gate;
    await route.fulfill({ json: { user: { id: 1, username: "researcher" } } });
  });
  await page.route(/\/$/, async (route) => {
    await route.fulfill({ contentType: "text/html", body: "<h1>Workspace</h1>" });
  });

  await page.getByLabel("Username").fill("researcher");
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.getByRole("button", { name: "Please wait..." })).toBeDisabled();
  release();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Workspace" })).toBeVisible();
});

test("register validates password confirmation and renders server errors", async ({ page }) => {
  await page.route("**/api/auth/register", async (route) => {
    await route.fulfill({ status: 409, json: { error: "Username already taken." } });
  });

  await page.goto("/register");

  await page.getByLabel("Username").fill("researcher");
  await page.getByLabel("Password", { exact: true }).fill("password123");
  await page.getByLabel("Confirm password").fill("password124");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Passwords do not match.");

  await page.getByLabel("Confirm password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Username already taken.");
});

test("theme follows the system and remembers explicit choices", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/login");
  const theme = page.getByLabel("Color theme");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await theme.selectOption("light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(theme).toHaveValue("light");
  await theme.selectOption("system");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
