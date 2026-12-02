import { expect, test } from '@playwright/test';

test.use({ locale: 'es-PE' });

test('the About-the-Team video is accessible, translated and responsive', async ({ page }) => {
  // Layout and attributes are checked without loading the external player.
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' }),
  );
  await page.goto('/');

  const block = page.locator('#team .team-video');
  const player = block.locator('iframe');
  await expect(block.getByRole('heading', { name: 'Conoce al equipo' })).toBeVisible();
  await expect(player).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/D4OGR9eWiB4');
  await expect(player).toHaveAttribute('title', 'Foundex — Video About-the-Team');
  await expect(player).toHaveAttribute('loading', 'lazy');
  await expect(block.getByRole('link', { name: 'Ver video del equipo en YouTube' })).toHaveAttribute(
    'href',
    'https://youtu.be/D4OGR9eWiB4',
  );
  await expect(page.locator('.team-video-space')).toHaveCount(0);

  await page.locator('.language-toggle').click();
  await expect(block.getByRole('heading', { name: 'Meet the team' })).toBeVisible();
  await expect(block.getByRole('link', { name: 'Watch the team video on YouTube' })).toBeVisible();

  for (const width of [1920, 1366, 768, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await player.boundingBox();
    expect(bounds, `${width}px`).not.toBeNull();
    expect(bounds!.width / bounds!.height, `${width}px`).toBeCloseTo(16 / 9, 1);
    expect(bounds!.x, `${width}px`).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width, `${width}px`).toBeLessThanOrEqual(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBe(width);
  }
});

test('the team video stays outside both EC10 variants', async ({ page }) => {
  for (const variant of ['A', 'B']) {
    await page.goto(`/experimento/ec10?testVariant=${variant}`);
    await expect(page.locator('#home h1')).toBeVisible();
    await expect(page.locator('.team-video')).toHaveCount(0);
  }
});
