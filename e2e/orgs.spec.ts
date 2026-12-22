import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ORG_MARKS } from '../src/config/site';
import { cv } from '../src/content/cv';
import { logos } from '../src/content/logos';
import { projects } from '../src/content/projects';
import type { Locale, OrgUrl } from '../src/content/types';

const PAGES: readonly (readonly [Locale, string, string])[] = [
  ['de', '/', '(öffnet in neuem Tab)'],
  ['en', '/en', '(opens in a new tab)'],
];

/** Third-party logos only show in the mixed variant; `'icons'` draws every mark itself. */
const mixed = ORG_MARKS === 'mixed';

const href = (url: OrgUrl, locale: Locale) => (typeof url === 'string' ? url : url[locale]);

for (const [locale, path, suffix] of PAGES) {
  test(`cv organisations link to their websites on ${path}`, async ({ page }) => {
    await page.goto(path);
    const linked = cv.filter((entry) => entry.orgUrl);
    const links = page.locator('#cv').getByTestId('org-link');
    await expect(links).toHaveCount(linked.length);

    for (const [index, entry] of linked.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveAttribute('href', href(entry.orgUrl!, locale));
      await expect(link).toHaveAttribute('href', /^https:\/\//);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      // One link, named by the visible org line plus the note that it leaves the site.
      await expect(link).toHaveAccessibleName(`${entry[locale].org} ${suffix}`);
      // The mark hangs under the dates: a second click target to the same site, kept out of
      // the tab order and the accessibility tree so the org line stays the one link.
      const markLink = page.getByTestId('cv-entry').nth(cv.indexOf(entry)).getByTestId('org-mark-link');
      await expect(markLink).toHaveAttribute('href', href(entry.orgUrl!, locale));
      await expect(markLink).toHaveAttribute('tabindex', '-1');
      await expect(markLink).toHaveAttribute('aria-hidden', 'true');
      await expect(markLink.locator('img')).toHaveCount(entry.logo && mixed ? 1 : 0);
      await expect(markLink.getByTestId('org-mark')).toHaveCount(1);
      await expect(link.getByTestId('org-mark')).toHaveCount(0);
    }
  });

  test(`logos load and stay small on ${path}`, async ({ page }) => {
    await page.goto(path);
    const images = page.locator('#cv').getByTestId('org-mark-link').locator('img');
    await expect(images).toHaveCount(mixed ? cv.filter((entry) => entry.logo).length : 0);
    for (const image of await images.all()) {
      await image.scrollIntoViewIfNeeded();
      // The name stands in the org line beside it, so the image is decorative.
      await expect(image).toHaveAttribute('alt', '');
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
        .toBe(true);
      const box = (await image.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(16);
      expect(box.height).toBeLessThanOrEqual(40);
      expect(box.width).toBeLessThanOrEqual(113);
    }
  });
}

test('every cv entry carries one mark, and the drawn ones are hidden from assistive tech', async ({
  page,
}) => {
  await page.goto('/');
  const entries = page.getByTestId('cv-entry');
  await expect(entries).toHaveCount(cv.length);
  for (const [index, entry] of cv.entries()) {
    const mark = entries.nth(index).getByTestId('org-mark');
    await expect(mark).toHaveCount(1);
    if (entry.logo && mixed) continue;
    const icon = mark.locator('svg');
    await expect(icon).toHaveAttribute('data-icon', entry.icon);
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    const box = (await icon.boundingBox())!;
    expect(box.width).toBeCloseTo(36, 0);
    expect(box.height).toBeCloseTo(36, 0);
  }
});

test('a drawn icon is in the signal colour and turns to the accent on hover and focus', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const link = page.locator('#cv').getByTestId('org-link').filter({ hasText: 'Eingebettete Systeme' });
  await link.scrollIntoViewIfNeeded();
  const entry = page.getByTestId('cv-entry').filter({ hasText: 'Eingebettete Systeme' });
  const colours = () =>
    entry.evaluate((li) => {
      const resolve = (value: string) => {
        const probe = document.createElement('i');
        probe.style.color = value;
        li.append(probe);
        const colour = getComputedStyle(probe).color;
        probe.remove();
        return colour;
      };
      return {
        icon: getComputedStyle(li.querySelector('[data-testid="org-mark"] svg')!).stroke,
        signal: resolve('var(--signal)'),
        accent: resolve('var(--accent)'),
      };
    });
  const rest = await colours();
  expect(rest.icon).toBe(rest.signal);
  await link.hover();
  await expect.poll(async () => (await colours()).icon).toBe(rest.accent);
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await colours()).icon).toBe(rest.signal);
  await link.focus();
  await expect.poll(async () => (await colours()).icon).toBe(rest.accent);
});

test('no university of tübingen logo is shown', async ({ page }) => {
  await page.goto('/');
  const tuebingen = page.getByTestId('cv-entry').filter({
    has: page.getByTestId('org-link').filter({ hasText: 'Universität Tübingen' }),
  });
  await expect(tuebingen).toHaveCount(4);
  await expect(tuebingen.locator('img')).toHaveCount(0);
});

test('a project shows the logo of its organisation as a link', async ({ page }) => {
  await page.goto('/en');
  const withOrg = projects.filter((project) => project.org);
  expect(withOrg.length).toBeGreaterThan(0);
  for (const project of withOrg) {
    const row = page.getByTestId('project-row').nth(projects.indexOf(project));
    const link = row.getByTestId('org-link');
    if (!mixed) {
      await row.getByRole('button').click();
      await expect(link).toHaveCount(0);
      continue;
    }
    await expect(link).toBeHidden();
    await row.getByRole('button').click();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', href(project.org!.url, 'en'));
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(`${project.org!.name} (opens in a new tab)`);
    const image = link.locator('img');
    await expect(image).toHaveAttribute('src', `/logos/${logos[project.org!.logo].file}`);
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  }
});

test('a logo shows its own colours at rest and under the pointer', async ({ page }) => {
  test.skip(!mixed, 'no logos in the icons-only variant');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const link = page.locator('#cv').getByTestId('org-link').filter({ hasText: 'Max-Planck-Gymnasium' });
  const image = page.getByTestId('cv-entry').filter({ hasText: 'Max-Planck-Gymnasium' }).locator('img');
  await link.scrollIntoViewIfNeeded();
  const filter = () => image.evaluate((img) => getComputedStyle(img).filter);
  expect(await filter()).toBe('none');
  await link.hover();
  expect(await filter()).toBe('none');
  // A one-colour mark stays in the text ink, so it never disappears on the dark ground.
  const mono = page.getByTestId('cv-entry').filter({ hasText: 'SinceAI' }).locator('img');
  expect(await mono.evaluate((img) => getComputedStyle(img).filter)).toContain('brightness(0)');
});

for (const theme of ['dark', 'light'] as const) {
  test(`the cv and an open project with logos pass the audit in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate((value) => {
      document.documentElement.setAttribute('data-theme', value);
    }, theme);
    await page.getByTestId('project-row').first().getByRole('button').click();
    await page.locator('#cv').scrollIntoViewIfNeeded();
    await expect(page.locator('#cv').getByTestId('cv-entry').last()).toHaveCSS('opacity', '1');
    const results = await new AxeBuilder({ page })
      .include('#cv')
      .include('#projects')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
