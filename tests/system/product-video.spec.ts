import { expect, test } from '@playwright/test';

test.use({ locale: 'es-PE' });

test('the public product video is accessible, translated and responsive', async ({ page }) => {
  // Browser layout and attributes should be testable without an external player.
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' }),
  );
  await page.goto('/');

  const section = page.locator('#about-the-product');
  const player = section.locator('iframe');
  await expect(section.getByRole('heading', { name: 'Descubre ArquiTech en acción' })).toBeVisible();
  await expect(player).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/pu3Juefr8Ec');
  await expect(player).toHaveAttribute('title', 'ArquiTech — About-the-Product Intro Video');
  await expect(player).toHaveAttribute('loading', 'lazy');
  await expect(player).toHaveAttribute('allowfullscreen', '');
  await expect(section.getByRole('link', { name: 'Ver video en YouTube' })).toHaveAttribute(
    'href',
    'https://youtu.be/pu3Juefr8Ec',
  );

  await page.locator('.language-toggle').click();
  await expect(section.getByRole('heading', { name: 'Discover ArquiTech in action' })).toBeVisible();
  await expect(section.getByRole('link', { name: 'Watch on YouTube' })).toBeVisible();

  for (const width of [1920, 1366, 768, 375, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await player.boundingBox();
    expect(bounds, `${width}px`).not.toBeNull();
    expect(bounds!.width / bounds!.height, `${width}px`).toBeCloseTo(16 / 9, 1);
    expect(bounds!.x, `${width}px`).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width, `${width}px`).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBe(width);
  }
});

test('the product video stays outside both EC10 variants', async ({ page }) => {
  for (const variant of ['A', 'B']) {
    await page.goto(`/experimento/ec10?testVariant=${variant}`);
    await expect(page.locator('#home h1')).toBeVisible();
    await expect(page.locator('#about-the-product')).toHaveCount(0);
  }
});
