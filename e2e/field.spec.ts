import { test, expect, type Page } from '@playwright/test';

const field = (page: Page) => page.getByTestId('hero-field');
const form = (page: Page) => field(page).locator('span').first();

test('the hero field is decorative and lets clicks through', async ({ page }) => {
  await page.goto('/');
  await expect(field(page)).toHaveAttribute('aria-hidden', 'true');
  await expect(field(page)).toHaveCSS('pointer-events', 'none');
  await expect(field(page)).toHaveAttribute('data-state', 'running');

  const hit = await page.evaluate(() => {
    const el = document.elementFromPoint(window.innerWidth * 0.8, window.innerHeight * 0.3);
    return el?.closest('[data-testid="hero-field"]') === null;
  });
  expect(hit).toBe(true);
  await page.getByTestId('theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the field stains on paper and glows in the darkroom', async ({ page }) => {
  await page.goto('/');
  await expect(form(page)).toHaveCSS('mix-blend-mode', 'multiply');
  await page.getByTestId('theme-toggle').click();
  await expect(form(page)).toHaveCSS('mix-blend-mode', 'screen');
});

test('the field stops drifting off-screen and on a hidden tab', async ({ page }) => {
  await page.goto('/');
  await expect(form(page)).toHaveCSS('animation-play-state', 'running');
  await page.locator('#links').scrollIntoViewIfNeeded();
  await expect(field(page)).toHaveAttribute('data-state', 'paused');
  await expect(form(page)).toHaveCSS('animation-play-state', 'paused');
  await page.locator('#start').scrollIntoViewIfNeeded();
  await expect(form(page)).toHaveCSS('animation-play-state', 'running');

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(form(page)).toHaveCSS('animation-play-state', 'paused');
});

test('reduced motion shows the field at rest', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(field(page)).toHaveAttribute('data-state', 'static');
  await expect(form(page)).toHaveCSS('animation-name', 'none');
});

/**
 * axe reports text over gradients as unknown, so the contrast of the hero and header text is measured
 * here. The text is hidden, the hero is photographed, and each line of text is compared
 * with the ground behind it, averaged over 8px blocks so single grains do not count.
 */
for (const theme of ['light', 'dark'] as const) {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    test(`hero text clears AA over the ${theme} field at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await page.evaluate((value) => {
        document.documentElement.setAttribute('data-theme', value);
      }, theme);
      // Let the entrance and the theme transition finish.
      await page.waitForTimeout(1200);
      const lines = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>(
            '#start p, #start h1, header a, header [data-testid], [data-testid="section-marker"]',
          ),
        ).flatMap((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const color = getComputedStyle(el).color;
          return Array.from(range.getClientRects(), (box) => ({
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
            color,
          })).filter((box) => box.width > 0 && box.height > 0);
        }),
      );
      await page.addStyleTag({
        content:
          '#start *, header *, [data-testid="section-marker"] { color: transparent !important; border-color: transparent !important; } #start p *, #start p::before { background: transparent !important; }',
      });

      // The drift is slow, so hold it at both ends and the middle of every cycle.
      for (const progress of [0, 0.5, 1]) {
        await page.evaluate((at) => {
          for (const animation of document.getAnimations()) {
            const timing = animation.effect?.getComputedTiming();
            if (timing?.iterations !== Infinity) continue;
            animation.pause();
            animation.currentTime = Number(timing.duration) * at;
          }
        }, progress);
        await page.waitForTimeout(300);
        const shot = (await page.screenshot()).toString('base64');
        const ratios = await measure(page, shot, lines);
        for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

type Line = {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
};

function measure(page: Page, shot: string, lines: Line[]) {
  return page.evaluate(
    async ({ shot, lines }) => {
      const luminance = (r: number, g: number, b: number) => {
        const linear = (v: number) =>
          v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
        return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      };
      const image = new Image();
      image.src = `data:image/png;base64,${shot}`;
      await image.decode();
      const surface = document.createElement('canvas');
      surface.width = image.width;
      surface.height = image.height;
      const context = surface.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const block = 8;
      return lines.map((line) => {
        const [r = 0, g = 0, b = 0] = (line.color.match(/[\d.]+/g) ?? []).map(Number);
        const ink = luminance(r, g, b);
        const width = Math.max(block, Math.floor(line.width));
        const height = Math.max(block, Math.floor(line.height));
        const { data } = context.getImageData(line.x, line.y, width, height);
        let worst = Infinity;
        for (let top = 0; top + block <= height; top += block) {
          for (let left = 0; left + block <= width; left += block) {
            let sum = 0;
            for (let y = top; y < top + block; y += 1) {
              for (let x = left; x < left + block; x += 1) {
                const i = (y * width + x) * 4;
                sum += luminance(data[i]!, data[i + 1]!, data[i + 2]!);
              }
            }
            const ground = sum / (block * block);
            const ratio = (Math.max(ink, ground) + 0.05) / (Math.min(ink, ground) + 0.05);
            worst = Math.min(worst, ratio);
          }
        }
        return worst;
      });
    },
    { shot, lines },
  );
}
