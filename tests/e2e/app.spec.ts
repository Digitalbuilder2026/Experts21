import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.nodes.length} nodes`)).toEqual([]);
}

test("STEP 6/10: neighbors of love, with passages and flags", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Ten nearest neighbors" })).toBeVisible();
  const first = page.locator(".neighbors li").first();
  await expect(first).toContainText("pity");
  await expect(first).toContainText("0.85");
  await expect(page.getByText(/Appears 455 times/)).toBeVisible();
  await expect(page.locator(".passage").first()).toBeVisible();
  await noHorizontalScroll(page);
  await axe(page);
});

test("accent-insensitive search and clicking a neighbor", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Look up a word");
  await input.fill("natasha");
  await expect(page.locator(".headword")).toHaveText("natásha");
  await page.locator(".neighbor").first().click();
  await expect(page).toHaveURL(/w=/);
});

test("STEP 7: war and peace score 0.7959 with shared passages", async ({ page }) => {
  await page.goto("/?tab=compare");
  await expect(page.locator(".gauge-number")).toHaveText("0.7959");
  await expect(page.getByText(/11 sentences contain both words/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Explain this score" })).toBeVisible();
  await noHorizontalScroll(page);
  await axe(page);
});

test("explain button reports clearly when the function isn't available", async ({ page }) => {
  await page.goto("/?tab=compare");
  await page.getByRole("button", { name: "Explain this score" }).click();
  await expect(page.getByRole("alert")).toContainText(/Netlify|failed/);
});

test("STEP 8: king - man + woman shows the honest failure", async ({ page }) => {
  await page.goto("/?tab=analogy");
  await expect(page.locator(".neighbors li").first()).toContainText("debauchery");
  await expect(page.getByText(/ranks/)).toContainText("queen");
  await axe(page);
});

test("STEP 9: map and heatmap with table fallbacks", async ({ page }) => {
  await page.goto("/?tab=map");
  await expect(page.getByText("Cosine similarity for every pair")).toBeVisible();
  await page.getByText("Show the heatmap as a table").click();
  await expect(page.locator("table").last()).toContainText("1.00");
  await noHorizontalScroll(page);
  await axe(page);
});

test("STEP 11: epoch lab shows 5 vs 10 epochs", async ({ page }) => {
  await page.goto("/?tab=lab");
  const row = page.locator("tr", { hasText: "war / peace" });
  await expect(row).toContainText("0.7959");
  await expect(row).toContainText("0.6378");
  await axe(page);
});

test("v1.1: character network and emotional arc", async ({ page }) => {
  await page.goto("/?tab=characters");
  await expect(page.locator("svg.network .node").first()).toBeVisible();
  await page.getByRole("button", { name: /^Pierre,/ }).click();
  await expect(page.getByText(/Strongest links/)).toBeVisible();
  await noHorizontalScroll(page);
  await axe(page);
  await page.goto("/?tab=emotion");
  await expect(page.locator("svg.arc path.arc-line")).toBeVisible();
  await axe(page);
});

test("keyboard: tabs move with arrow keys and state lives in the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Neighbors" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Compare" })).toHaveAttribute("aria-selected", "true");
  await expect(page).toHaveURL(/tab=compare/);
  await page.goto("/?tab=compare&cmp=love,friendship");
  await expect(page.locator(".gauge-number")).toHaveText("0.8389");
});

test("how it works page passes axe", async ({ page }) => {
  await page.goto("/?tab=about");
  await expect(page.getByRole("heading", { name: "How this works" })).toBeVisible();
  await axe(page);
});
