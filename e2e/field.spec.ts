import { test, expect, type Page } from '@playwright/test';

const field = (page: Page) => page.getByTestId('hero-field');
const form = (page: Page) => field(page).locator('span').first();
const cell = (page: Page) => page.getByTestId('hero-cell');
const stains = (page: Page) => page.getByTestId('page-stains');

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

test('reduced motion shows the field and the cells at rest', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(field(page)).toHaveAttribute('data-state', 'static');
  await expect(form(page)).toHaveCSS('animation-name', 'none');
  await expect(cell(page)).toHaveAttribute('data-drawn', 'true');
  await page.waitForTimeout(1200);
  const first = await field(page).screenshot();
  await page.waitForTimeout(700);
  const second = await field(page).screenshot();
  expect(first.equals(second)).toBe(true);
});

test('a field of cells lies in the hero, most of it on the right and some in the upper left', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(cell(page)).toHaveAttribute('data-drawn', 'true');
  await expect(cell(page)).toBeVisible();
  await expect(cell(page)).toHaveAttribute('data-cells', '9');
  const box = (await cell(page).boundingBox())!;
  // The canvas reaches from the cells in the left corner to those on the right edge.
  expect(box.x).toBeLessThan(200);
  expect(box.x + box.width).toBeGreaterThan(1300);
  // Nothing sits cramped under the header.
  expect(box.y).toBeGreaterThan(70);
});

/** Strokes the mouse back and forth across the large cell above the name. */
async function strokeCell(page: Page) {
  await page.mouse.move(980, 190);
  for (let pass = 0; pass < 3; pass += 1) {
    await page.mouse.move(1180, 290, { steps: 8 });
    await page.mouse.move(1000, 200, { steps: 8 });
  }
}

test('a stroke of the mouse drags a cell along, and it settles again', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(cell(page)).toHaveAttribute('data-dragged', 'false');
  await strokeCell(page);
  await expect(cell(page)).toHaveAttribute('data-dragged', 'true');
  // Left alone, the cell eases back onto its drift path.
  await expect(cell(page)).toHaveAttribute('data-dragged', 'false', { timeout: 8000 });
});

test('a resting pointer, touch and reduced motion drag nothing', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(cell(page)).toHaveAttribute('data-dragged', 'false');
  // The pointer lies on the cell without moving: its place alone does nothing.
  await page.mouse.move(1087, 243);
  await page.waitForTimeout(600);
  await expect(cell(page)).toHaveAttribute('data-dragged', 'false');

  // A finger moving across the cell is not a mouse.
  await page.evaluate(() => {
    for (let i = 0; i <= 16; i += 1) {
      window.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerType: 'touch',
          clientX: 1000 + i * 12,
          clientY: 200 + i * 6,
          bubbles: true,
        }),
      );
    }
  });
  await page.waitForTimeout(400);
  await expect(cell(page)).toHaveAttribute('data-dragged', 'false');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(field(page)).toHaveAttribute('data-state', 'static');
  await strokeCell(page);
  await page.waitForTimeout(400);
  await expect(cell(page)).toHaveAttribute('data-dragged', 'false');
});

test('the cells leave no ink behind the hero text', async ({ page }) => {
  // Everything stands still, so the text boxes can be compared with and without the cells.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(cell(page)).toHaveAttribute('data-drawn', 'true');
    await page.waitForTimeout(1600);
    const texts = await page.locator('[data-cell-avoid]').all();
    expect(texts.length).toBeGreaterThanOrEqual(3);
    const withCells = (await page.screenshot()).toString('base64');
    await cell(page).evaluate((canvas) => (canvas.style.visibility = 'hidden'));
    const without = (await page.screenshot()).toString('base64');
    // Blending the canvas shifts the rounding of the whole field by a level or two; ink
    // would show as far more than that.
    const worst = await page.evaluate(
      async ({ shots }) => {
        const [a, b] = await Promise.all(
          shots.map(async (shot) => {
            const image = new Image();
            image.src = `data:image/png;base64,${shot}`;
            await image.decode();
            const surface = document.createElement('canvas');
            surface.width = image.width;
            surface.height = image.height;
            const context = surface.getContext('2d')!;
            context.drawImage(image, 0, 0);
            return context;
          }),
        );
        let worst = 0;
        for (const node of document.querySelectorAll('[data-cell-avoid]')) {
          const box = node.getBoundingClientRect();
          const area = [Math.floor(box.x), Math.floor(box.y), Math.ceil(box.width), Math.ceil(box.height)] as const;
          const one = a!.getImageData(...area).data;
          const two = b!.getImageData(...area).data;
          for (let i = 0; i < one.length; i += 1) worst = Math.max(worst, Math.abs(one[i]! - two[i]!));
        }
        return worst;
      },
      { shots: [withCells, without] },
    );
    expect(worst).toBeLessThanOrEqual(3);
  }
});

test('the cells drift and the focus pulls, slowly', async ({ page }) => {
  await page.goto('/');
  await expect(cell(page)).toHaveAttribute('data-drawn', 'true');
  await page.waitForTimeout(2000);
  const before = await cell(page).screenshot();
  // The focus rests for its first six seconds and then begins to travel.
  await page.waitForTimeout(10_000);
  const after = await cell(page).screenshot();
  expect(before.equals(after)).toBe(false);
});

test('the cells are left out when there is no room above the text', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  await expect(field(page)).toHaveAttribute('data-state', 'running');
  await expect(cell(page)).toBeHidden();
});

test('the stains run down the whole page, stand still and stay out of the way', async ({
  page,
}) => {
  await page.goto('/');
  await expect(stains(page)).toHaveCount(5);
  for (const band of await stains(page).all()) {
    await expect(band).toHaveAttribute('aria-hidden', 'true');
    await expect(band).toHaveCSS('pointer-events', 'none');
    await expect(band.locator('span').first()).toHaveCSS('animation-name', 'none');
    await expect(band.locator('span').first()).toHaveCSS('mix-blend-mode', 'multiply');
  }
  // They reach past the side edges without widening the page.
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  // A stain colours the margin beside the first section, and it scrolls with the page.
  const top = () => stains(page).first().locator('span').first().evaluate((el) => el.getBoundingClientRect().top);
  const before = await top();
  await page.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
  expect(await top()).toBeCloseTo(before - 300, 0);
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

/**
 * The stains run behind every section, and the header and the section marker pass over all
 * of them. So the whole page is walked a screen at a time and every line of text on it is
 * measured the same way. Reduced motion holds the field still and reveals every section.
 */
const WALKS = [
  { path: '/', width: 1440, height: 900, open: false },
  { path: '/', width: 1440, height: 900, open: true },
  { path: '/en', width: 1440, height: 900, open: false },
  { path: '/', width: 1024, height: 768, open: false },
  { path: '/', width: 768, height: 1024, open: false },
  { path: '/', width: 740, height: 900, open: false },
  { path: '/', width: 390, height: 844, open: false },
  { path: '/en', width: 390, height: 844, open: false },
];

for (const theme of ['light', 'dark'] as const) {
  for (const { path, open, ...viewport } of WALKS) {
    const rows = open ? ' with every project open' : '';
    test(`all text on ${path} clears AA over the ${theme} stains at ${viewport.width}px${rows}`, async ({
      page,
    }) => {
      test.slow();
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await page.evaluate((value) => {
        document.documentElement.setAttribute('data-theme', value);
      }, theme);
      await expect(cell(page)).toHaveAttribute('data-drawn', 'true');
      if (open) {
        for (const row of await page.getByTestId('project-row').getByRole('button').all()) {
          await row.click();
        }
      }
      const hide = await page.addStyleTag({ content: '/* filled in below */' });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);

      let measured = 0;
      let onMarker = 0;
      let worst = { ratio: Infinity, at: '' };
      for (let top = 0; top < height; top += viewport.height - 140) {
        await hide.evaluate((style) => (style.textContent = ''));
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
        await page.waitForTimeout(250);
        const lines = await page.evaluate(() => {
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          const chip = document.querySelector('[data-testid="section-marker"]')?.parentElement;
          const cover = chip?.getBoundingClientRect();
          const found: {
            x: number;
            y: number;
            width: number;
            height: number;
            color: string;
            marker: boolean;
          }[] = [];
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const parent = node.parentElement;
            if (!node.textContent?.trim() || !parent) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const color = getComputedStyle(parent).color;
            for (const box of range.getClientRects()) {
              const x = Math.max(0, Math.floor(box.left));
              const y = Math.max(0, Math.floor(box.top));
              const width = Math.min(window.innerWidth, Math.ceil(box.right)) - x;
              const height = Math.min(window.innerHeight, Math.ceil(box.bottom)) - y;
              if (width < 8 || height < 8) continue;
              // Text that has scrolled under the header or the marker is covered by them,
              // not lying on the field.
              const marker = chip?.contains(parent) ?? false;
              const hit = document.elementFromPoint(x + width / 2, y + height / 2);
              if (hit?.closest('header') && !parent.closest('header')) continue;
              if (
                cover &&
                !marker &&
                x < cover.right &&
                x + width > cover.left &&
                y < cover.bottom &&
                y + height > cover.top
              ) {
                continue;
              }
              found.push({ x, y, width, height, color, marker });
            }
          }
          return found;
        });
        await hide.evaluate((style) => {
          style.textContent =
            '*, *::before, *::after { color: transparent !important; border-color: transparent !important; }';
        });
        await page.waitForTimeout(50);
        const shot = (await page.screenshot()).toString('base64');
        const ratios = await measure(page, shot, lines);
        ratios.forEach((ratio, index) => {
          const line = lines[index]!;
          if (ratio < worst.ratio) worst = { ratio, at: `${line.color} at ${line.x},${top + line.y}` };
        });
        measured += ratios.length;
        onMarker += lines.filter((line) => line.marker).length;
      }
      expect(measured).toBeGreaterThan(100);
      // The marker floats over every stain on the right; make sure it was not skipped.
      if (viewport.width >= 1024) expect(onMarker).toBeGreaterThan(0);
      expect(worst.ratio, worst.at).toBeGreaterThanOrEqual(4.5);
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
