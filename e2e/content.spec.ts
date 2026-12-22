import { test, expect } from '@playwright/test';

test('german hero renders name, kicker and positioning', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Armin Burkhardt');
  await expect(page.getByText('Informatikstudent · Universität Tübingen')).toBeVisible();
  await expect(page.getByText(/Machine Learning und LLM-Systeme\s+in Medizin, Recht und Finanzen/)).toBeVisible();
});

test('english hero renders the translated positioning', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByText(/Machine learning and LLM systems\s+in medicine, law and finance/)).toBeVisible();
});

test('hero occupies the first viewport', async ({ page }) => {
  await page.goto('/');
  const box = await page.locator('#start').boundingBox();
  const viewport = page.viewportSize();
  expect(box?.height ?? 0).toBeGreaterThan((viewport?.height ?? 0) * 0.8);
});

test('intro renders the label and all five facts', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Über mich' })).toBeVisible();
  const facts = page.getByTestId('fact');
  await expect(facts).toHaveCount(5);
  await expect(page.getByText('B.Sc. Informatik, Universität Tübingen, 2024 - 2027')).toBeVisible();
});

test('english intro uses translated fact labels', async ({ page }) => {
  await page.goto('/en');
  await expect(
    page.getByText('Machine Learning Engineer, DenkBox GmbH'),
  ).toBeVisible();
});

test('cv lists every entry and shows the grade in the locale format', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lebenslauf' })).toBeVisible();
  await expect(page.getByTestId('cv-entry')).toHaveCount(12);
  await expect(page.getByTestId('grade')).toContainText('1,08');

  await page.goto('/en');
  await expect(page.getByTestId('grade')).toContainText('1.08');
  await expect(page.getByTestId('grade').locator('data')).toHaveAttribute('value', '1.08');
});

test('skills render every group with its items in both locales', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Kenntnisse' })).toBeVisible();
  const groups = page.getByTestId('skill-group');
  await expect(groups).toHaveCount(4);
  await expect(groups.nth(0)).toContainText('Programmierung');
  await expect(groups.nth(0).getByTestId('skill')).toHaveCount(8);
  await expect(groups.nth(1).getByTestId('skill')).toHaveCount(9);
  await expect(groups.nth(2)).toContainText('Deutsch (Muttersprache)');

  await page.goto('/en');
  await expect(page.getByRole('heading', { name: 'Skills' })).toBeVisible();
  await expect(page.getByTestId('skill-group').nth(3)).toContainText('Interests');
  await expect(page.getByTestId('skill')).toHaveCount(24);
});

test('skills sit between the cv and the contact section', async ({ page }) => {
  await page.goto('/');
  const order = await page
    .locator('main section')
    .evaluateAll((sections) => sections.map((section) => section.id));
  expect(order).toEqual(['start', 'intro', 'projects', 'cv', 'skills', 'links']);
});

for (const width of [390, 768, 1024, 1440]) {
  test(`the fact grid and the page fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    for (const fact of await page.getByTestId('fact').all()) {
      const box = await fact.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      // A cell squeezed below this cannot hold its label on one line.
      expect(box!.width).toBeGreaterThan(150);
    }
  });
}
