// Run against a running local DevLoom: node scripts/verify-showcase.mjs
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const baseURL = process.env.SHOWCASE_TEST_URL || 'http://localhost:3000';
const output = await mkdtemp(join(tmpdir(), 'devloom-showcase-'));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
page.setDefaultNavigationTimeout(120000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const studio = page.locator('.showcase-studio');

try {
  await page.goto(`${baseURL}/categories/video-tools`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: /Website Showcase Studio/ }).click();
  await studio.locator('#create').waitFor({ state: 'visible' });
  await studio.locator('#status').filter({ hasText: /DevLoom example is ready/ }).waitFor();
  await page.waitForFunction(() => !document.querySelector('.showcase-studio #create').disabled);
  if (await studio.locator('#connectionText').count()) {
    await studio.locator('#connectionText').filter({ hasText: /Screenshot mode|URL capture ready/ }).waitFor();
  }
  assert.match(await studio.locator('#status').innerText(), /DevLoom example is ready/);
  const sampleImage = await readFile(new URL('../public/showcase-studio/devloom-sample.png', import.meta.url));
  const servedSample = await page.request.get(`${baseURL}/showcase-studio/devloom-sample.png`);
  assert.equal(servedSample.status(), 200);
  assert.deepEqual(await servedSample.body(), sampleImage);
  await studio.locator('#sample').click();
  assert.equal(await studio.locator('#url').inputValue(), 'https://devloom.xyz/');
  assert.match(await studio.locator('#sample').innerText(), /Use DevLoom example/);
  assert.ok((await studio.locator('#imageName').innerText()).includes(`${sampleImage.readUInt32BE(16)} × ${sampleImage.readUInt32BE(20)}`));
  const removedSample = await page.request.get(`${baseURL}/showcase-studio/sample.png`);
  assert.equal(removedSample.status(), 404);
  assert.match(await studio.evaluate(el => getComputedStyle(el).fontFamily), /Geist/i);

  // Inspect every scene, both presentations, and configuration changes.
  for (const view of ['browserView', 'laptopView']) {
    await studio.locator(`#${view}`).click();
    for (let scene = 0; scene < 5; scene++) {
      await studio.locator(`[data-scene="${scene}"]`).click();
      assert.equal(await studio.locator(`[data-scene="${scene}"]`).getAttribute('aria-pressed'), 'true');
    }
  }
  await studio.locator('#duration').selectOption('12');
  assert.equal(await studio.locator('#scrollTiming').innerText(), '5–12 s');
  await studio.locator('#duration').selectOption('8');
  await studio.locator('#scroll').fill('50');
  await studio.locator('#scroll').dispatchEvent('input');
  assert.equal(await studio.locator('#scrollValue').innerText(), '50%');

  // Uploaded screenshots must decode and appear in the preview.
  await studio.locator('#upload').setInputFiles('public/showcase-studio/devloom-sample.png');
  await studio.locator('#status').filter({ hasText: /Screenshot ready/ }).waitFor();
  await studio.locator('#url').fill('javascript:alert(1)');
  await studio.locator('#preview').click();
  await studio.locator('#status.error').filter({ hasText: /valid HTTP or HTTPS/ }).waitFor();
  await studio.locator('#url').fill('https://example.com/');

  // Stop must restore controls and permit a subsequent recording.
  await studio.locator('#audio').uncheck();
  await studio.locator('#preview').click();
  await studio.locator('#previewTag').filter({ hasText: /Playing preview/ }).waitFor();
  assert.equal(await studio.locator('#create').isDisabled(), true);
  await studio.locator('#stop').click();
  assert.equal(await studio.locator('#create').isEnabled(), true);

  await studio.screenshot({ path: join(output, 'desktop-light.png') });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await studio.screenshot({ path: join(output, 'desktop-dark.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await studio.screenshot({ path: join(output, 'mobile-dark.png') });
  assert.equal(await studio.evaluate(el => el.scrollWidth <= el.clientWidth), true, 'Studio must not overflow on mobile');
  await page.setViewportSize({ width: 1440, height: 1100 });

  // Exercise real MediaRecorder and synthesized audio, then decode its output.
  await studio.locator('#audio').check();
  await studio.locator('#create').click();
  await studio.locator('#previewTag').filter({ hasText: /Recording/ }).waitFor();
  await studio.locator('#stop').click();
  await studio.locator('#create').click();
  await studio.locator('#download').waitFor({ state: 'visible', timeout: 25000 });
  const metadata = await studio.locator('#download').evaluate(async link => {
    const blob = await fetch(link.href).then(response => response.blob());
    const video = document.createElement('video');
    video.muted = true;
    video.src = link.href;
    await new Promise((resolve, reject) => { video.onloadeddata = resolve; video.onerror = reject; });
    return { width: video.videoWidth, height: video.videoHeight, size: blob.size, type: blob.type };
  });
  assert.equal(metadata.width, 1920);
  assert.equal(metadata.height, 1080);
  assert.ok(metadata.size > 10000);
  assert.match(metadata.type, /^video\/(mp4|webm)/);
  const [download] = await Promise.all([page.waitForEvent('download'), studio.locator('#download').click()]);
  const videoPath = join(output, download.suggestedFilename());
  await download.saveAs(videoPath);
  const bytes = await readFile(videoPath);
  assert.ok(bytes.length > 10000);
  console.log('Verified real video export:', JSON.stringify(metadata));

  // URL capture is optional locally and forbidden on hosted addresses.
  const health = await page.request.get(`${baseURL}/api/showcase/health`).then(response => response.json());
  if (health.ok) {
    await studio.locator('#autoMode').click();
    await studio.locator('#url').fill(health.mode === 'hosted' ? 'https://example.com/' : `${baseURL}/categories/video-tools`);
    await studio.locator('#capture').click();
    await studio.locator('#status.success').filter({ hasText: /Website captured:/ }).waitFor({ timeout: 90000 });
    console.log(`Verified automatic ${health.mode} URL capture.`);
    const invalid = await page.request.post(`${baseURL}/api/showcase/capture`, {
      headers: { origin: new URL(baseURL).origin }, data: { url: 'file:///etc/passwd' },
    });
    assert.equal(invalid.status(), 400);
  }
  const foreignOrigin = await page.request.post(`${baseURL}/api/showcase/capture`, {
    headers: { origin: 'https://unrelated.example' }, data: { url: 'https://example.com' },
  });
  assert.equal(foreignOrigin.status(), 403);
  const hosted = await page.request.get(`${baseURL}/api/showcase/health`, {
    headers: { 'x-forwarded-host': 'devloom.xyz' },
  }).then(response => response.json());
  assert.equal(hosted.ok, health.ok && health.mode === 'hosted');

  // Navigate away and return: effects must not leave duplicate listeners/recorders.
  await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Video Tools' }).click();
  await page.getByRole('link', { name: /Website Showcase Studio/ }).click();
  await studio.locator('#status').filter({ hasText: /DevLoom example is ready/ }).waitFor();
  await page.waitForFunction(() => document.querySelector('.showcase-studio #create')?.disabled === false);
  assert.deepEqual(errors, []);
  console.log(`Showcase checks passed. Visuals and exported video: ${output}`);
} finally {
  await browser.close();
}
