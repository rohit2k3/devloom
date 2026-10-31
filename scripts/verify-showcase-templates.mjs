import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';

const baseURL = process.env.SHOWCASE_TEST_URL || 'http://localhost:3000';
const output = await mkdtemp(join(tmpdir(), 'devloom-templates-'));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1150 } });
await page.addInitScript(() => {
  window.showcaseRotations = [];
  window.showcaseCaptions = [];
  const rotate = CanvasRenderingContext2D.prototype.rotate;
  CanvasRenderingContext2D.prototype.rotate = function(angle) {
    if (this.canvas.id === 'stage') window.showcaseRotations.push(angle);
    return rotate.call(this, angle);
  };
  const fillText = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function(...args) {
    if (this.canvas.id === 'stage') window.showcaseCaptions.push(String(args[0]));
    return fillText.apply(this, args);
  };
});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  await page.goto(`${baseURL}/tools/website-showcase-studio`, { waitUntil: 'domcontentloaded' });
  const studio = page.locator('.showcase-studio');
  await studio.locator('#status').filter({ hasText: /DevLoom example is ready/ }).waitFor();
  const ids = await studio.locator('[data-template]').evaluateAll(buttons => buttons.map(button => button.dataset.template));
  assert.equal(ids.length, 7);
  const frames = new Set();
  for (const id of ids) {
    await studio.locator(`[data-template="${id}"]`).click();
    assert.equal(await studio.locator(`[data-template="${id}"]`).getAttribute('aria-pressed'), 'true');
    assert.equal(await studio.locator('[data-template][aria-pressed="true"]').count(), 1);
    for (let scene = 0; scene < 5; scene++) {
      await studio.locator(`[data-scene="${scene}"]`).click();
      assert.equal(await studio.locator(`[data-scene="${scene}"]`).getAttribute('aria-pressed'), 'true');
    }
    await studio.locator('[data-scene="3"]').click();
    const pixels = await studio.locator('#stage').screenshot();
    frames.add(createHash('sha256').update(pixels).digest('hex'));
    await studio.locator('#stage').screenshot({ path: join(output, `${id}.png`) });
    assert.ok((await studio.locator('#templateDescription').innerText()).length > 20);
  }
  assert.equal(frames.size, 7, 'Every template must produce a different rendered scene');
  assert.equal(await studio.locator('#showcaseRotation').inputValue(), '0');
  assert.equal(await page.evaluate(() => window.showcaseRotations.every(angle => Math.abs(angle) < 1e-9)), true, 'Templates must not rotate automatically');
  for (const id of ids) {
    await studio.locator(`[data-template="${id}"]`).click();
    await page.evaluate(() => { window.showcaseRotations = []; });
    await studio.locator('#showcaseRotation').fill('10');
    await studio.locator('#showcaseRotation').dispatchEvent('input');
    assert.equal(await studio.locator('#rotationValue').innerText(), '10°');
    assert.ok(await page.evaluate(() => window.showcaseRotations.some(angle => Math.abs(angle - Math.PI / 18) < 1e-9)));
    await studio.locator('#showcaseRotation').fill('0');
    await studio.locator('#showcaseRotation').dispatchEvent('input');
  }

  await studio.locator('[data-template="tablet"]').click();
  assert.equal(await studio.locator('#tabletOptions').isVisible(), true);
  await studio.locator('#tabletBezel').fill('8');
  await studio.locator('#tabletBezel').dispatchEvent('input');
  const thin = await studio.locator('#stage').screenshot();
  await studio.locator('#tabletBezel').fill('80');
  await studio.locator('#tabletBezel').dispatchEvent('input');
  const thick = await studio.locator('#stage').screenshot();
  assert.notEqual(createHash('sha256').update(thin).digest('hex'), createHash('sha256').update(thick).digest('hex'));
  assert.equal(await studio.locator('#tabletBezelValue').innerText(), '80 px');
  await studio.locator('#stage').screenshot({ path: join(output, 'tablet-thick-bezel.png') });
  await studio.locator('[data-template="classic-browser"]').click();
  assert.equal(await studio.locator('#tabletOptions').isVisible(), false);
  await studio.locator('[data-template="tablet"]').click();
  assert.equal(await studio.locator('#tabletBezel').inputValue(), '80');
  await studio.locator('#tabletBezel').fill('24');
  await studio.locator('#tabletBezel').dispatchEvent('input');

  await studio.locator('[data-template="editorial"]').click();
  assert.equal(await studio.locator('#templateTextOptions').isVisible(), true);
  for (const [field, value] of [['copyEyebrow', 'INTRODUCING'], ['copyHeadline', 'Build with\nDevLoom'], ['copyLabel', 'Tools for your next idea'], ['copyFooterLeft', '01 / Create'], ['copyFooterRight', '02 / Ship']]) {
    await studio.locator(`#${field}`).fill(value);
  }
  await studio.locator('[data-scene="3"]').click();
  const copy = await page.evaluate(() => window.showcaseCaptions);
  for (const value of ['INTRODUCING', 'Build with', 'DevLoom', 'Tools for your next idea', '01 / Create', '02 / Ship']) assert.ok(copy.includes(value), `${value} must be drawn into the recording canvas`);
  await studio.locator('#stage').screenshot({ path: join(output, 'editorial-custom-text.png') });
  await studio.locator('#showTemplateText').uncheck();
  await page.evaluate(() => { window.showcaseCaptions = []; });
  await studio.locator('[data-scene="3"]').click();
  assert.equal(await page.evaluate(() => window.showcaseCaptions.length), 0);
  assert.equal(await studio.locator('#copyHeadline').isDisabled(), true);
  await studio.locator('#showTemplateText').check();
  await studio.locator('[data-template="midnight"]').click();
  assert.equal(await studio.locator('[data-copy-field="headline"]').isVisible(), false);
  await studio.locator('#copyLabel').fill('DEVLOOM / MADE FOR BUILDERS');
  await studio.locator('#copyBadge').fill('NEW RELEASE');
  await studio.locator('[data-template="editorial"]').click();
  assert.equal(await studio.locator('#copyHeadline').inputValue(), 'Build with\nDevLoom');

  for (const [id, view] of [['studio-laptop', 'laptop'], ['classic-browser', 'browser'], ['desktop-monitor', 'monitor'], ['tablet', 'tablet']]) {
    await studio.locator(`#${view}View`).click();
    assert.equal(await studio.locator(`[data-template="${id}"]`).getAttribute('aria-pressed'), 'true');
  }
  await studio.locator('[data-template="aurora"]').click();
  await studio.locator('#preview').click();
  await studio.locator('#previewTag').filter({ hasText: /Playing preview/ }).waitFor();
  assert.equal(await studio.locator('[data-template]:enabled').count(), 0);
  await studio.locator('#stop').click();
  assert.equal(await studio.locator('[data-template]:enabled').count(), 7);

  // Exercise both the new browser composition and the new device composition
  // through the real recorder, and decode the resulting video files.
  for (const id of ['midnight', 'tablet']) {
    await studio.locator(`[data-template="${id}"]`).click();
    if (id === 'midnight') await studio.locator('#audio').check();
    else await studio.locator('#audio').uncheck();
    await studio.locator('#create').click();
    await studio.locator('#previewTag').filter({ hasText: /Recording/ }).waitFor();
    assert.equal(await studio.locator('[data-template]:enabled').count(), 0);
    assert.equal(await studio.locator('#showcaseRotation').isDisabled(), true);
    assert.equal(await studio.locator('#tabletBezel').isDisabled(), true);
    assert.equal(await studio.locator('[data-copy-key]:enabled').count(), 0);
    await studio.locator('#previewTag').filter({ hasText: 'Video ready' }).waitFor({ timeout: 25000 });
    const metadata = await studio.locator('#download').evaluate(async link => {
      const blob = await fetch(link.href).then(response => response.blob());
      const video = document.createElement('video');
      video.src = link.href;
      await new Promise((resolve, reject) => { video.onloadeddata = resolve; video.onerror = reject; });
      return { width: video.videoWidth, height: video.videoHeight, size: blob.size, name: link.download };
    });
    assert.equal(metadata.width, 1920);
    assert.equal(metadata.height, 1080);
    assert.ok(metadata.size > 10000);
    assert.ok(metadata.name.includes(id));
    if (id === 'tablet') {
      await studio.locator('#tabletBezel').fill('40');
      await studio.locator('#tabletBezel').dispatchEvent('input');
      assert.equal(await studio.locator('#download').isVisible(), false);
    }
    console.log(`Verified ${id} video export: ${JSON.stringify(metadata)}`);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await studio.locator('[data-template="tablet"]').click();
  await studio.locator('[data-scene="3"]').click();
  assert.equal(await studio.locator('#download').isVisible(), false, 'A previous template export must not appear to be the new template');
  assert.equal(await studio.evaluate(element => element.scrollWidth <= element.clientWidth), true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: join(output, 'mobile.png'), fullPage: true });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await studio.locator('[data-template="editorial"]').click();
  assert.equal(await studio.evaluate(element => element.scrollWidth <= element.clientWidth), true);
  assert.deepEqual(errors, []);
  console.log(`Verified all templates, zero automatic rotation, rotation controls, tablet bezels, editable captions, mobile layout, and real video exports. Previews: ${output}`);
} finally {
  await browser.close();
}
