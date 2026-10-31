// Browser regression checks for failed health responses and service recovery.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const baseURL = process.env.SHOWCASE_TEST_URL || 'http://localhost:3000';
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let health = { status: 500, contentType: 'text/plain', body: 'Internal Server Error' };
  await page.route('**/api/showcase/health', route => route.fulfill(health));
  const image = await readFile(new URL('../public/showcase-studio/devloom-sample.png', import.meta.url));
  await page.route('**/api/showcase/capture', route => route.fulfill({
    json: { image: `data:image/png;base64,${image.toString('base64')}`, title: 'DevLoom recovery test' },
  }));
  await page.goto(`${baseURL}/tools/website-showcase-studio`, { waitUntil: 'domcontentloaded' });
  const studio = page.locator('.showcase-studio');
  await studio.locator('#status').filter({ hasText: /DevLoom example is ready/ }).waitFor();
  await studio.locator('#standalone').filter({ hasText: /HTTP 500/ }).waitFor();
  assert.doesNotMatch(await studio.locator('#standalone').innerText(), /status is not a function/);
  await studio.locator('#autoMode').click();

  for (const test of [
    { status: 502, contentType: 'text/html', body: '<h1>Bad Gateway</h1>', message: /HTTP 502/ },
    { status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Chromium is missing from the server image.' }), message: /HTTP 503.*Chromium is missing/ },
    { status: 200, contentType: 'text/html', body: '<h1>Wrong upstream</h1>', message: /HTTP 200.*not valid JSON/ },
    { status: 200, contentType: 'application/json', body: JSON.stringify({ ok: false, service: 'showcase-local-capture', message: 'Capture has been disabled by the server.' }), message: /Capture has been disabled/ },
  ]) {
    health = { status: test.status, contentType: test.contentType, body: test.body };
    await studio.locator('#capture').click();
    await studio.locator('#status.error').filter({ hasText: test.message }).waitFor();
    assert.doesNotMatch(await studio.locator('#status').innerText(), /status is not a function/);
    assert.equal(await studio.locator('#capture').isEnabled(), true);
  }

  health = { status: 200, contentType: 'application/json', body: JSON.stringify({
    ok: true, service: 'showcase-local-capture', message: 'URL capture is ready.',
  }) };
  await studio.locator('#capture').click();
  await studio.locator('#status.success').filter({ hasText: /Website captured: DevLoom recovery test/ }).waitFor();
  assert.deepEqual(errors, []);
  console.log('Verified HTTP 500/502/503 handling, server JSON messages, invalid JSON, disabled capture, and recovery without reloading.');
} finally {
  await browser.close();
}
