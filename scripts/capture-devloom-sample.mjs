// Refresh the bundled example using the actual DevLoom homepage.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const url = process.env.SHOWCASE_SAMPLE_URL || 'https://devloom.xyz/';
const destination = fileURLToPath(new URL('../public/showcase-studio/devloom-sample.png', import.meta.url));
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1,
    colorScheme: 'light', reducedMotion: 'reduce',
  });
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByRole('heading', { name: 'Free Developer Tools', exact: true }).waitFor();
  assert.ok(await page.getByRole('link', { name: /DevLoom/, exact: false }).count());
  await page.evaluate(async () => {
    await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 5000))]);
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 24000); y += 800) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 80));
    }
    window.scrollTo(0, 0);
  });
  await page.locator('nextjs-portal').evaluateAll(elements => elements.forEach(element => element.remove()));
  await page.screenshot({ path: destination, fullPage: true, animations: 'disabled' });
  console.log(JSON.stringify({ source: page.url(), title: await page.title(), destination,
    width: 1600, height: await page.evaluate(() => document.documentElement.scrollHeight) }));
} finally {
  await browser.close();
}
