// Verify the deployable standalone output, rather than the development server.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { join, resolve, sep } from 'node:path';

const standalone = fileURLToPath(new URL('../.next/standalone/', import.meta.url));
const requireStandalone = createRequire(join(standalone, 'package.json'));
for (const packageName of ['playwright', 'playwright-core']) {
  assert.ok(resolve(requireStandalone.resolve(packageName)).startsWith(resolve(standalone) + sep), `${packageName} must resolve inside the deployment`);
}
await access(join(standalone, 'node_modules/playwright-core/browsers.json'));
for (const route of ['health', 'capture']) {
  const trace = JSON.parse(await readFile(new URL(`../.next/server/app/api/showcase/${route}/route.js.nft.json`, import.meta.url), 'utf8'));
  assert.ok(trace.files.some(file => file.replaceAll('\\', '/').endsWith('/node_modules/playwright-core/browsers.json')), `${route} must trace browsers.json`);
}
const { chromium } = requireStandalone('playwright');
assert.equal(typeof chromium.executablePath(), 'string');
console.log('Verified standalone Playwright import, browsers.json, and both route traces.');

const listener = net.createServer();
await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve));
const port = listener.address().port;
await new Promise(resolve => listener.close(resolve));
const baseURL = `http://127.0.0.1:${port}`;
let logs = '', failure;
const server = spawn(process.execPath, [join(standalone, 'server.js')], {
  cwd: standalone,
  env: { ...process.env, NODE_ENV: 'production', PORT: String(port), HOSTNAME: '127.0.0.1',
    SHOWCASE_CAPTURE_ENABLED: '1', SHOWCASE_CAPTURE_ALLOW_REMOTE: '1', SHOWCASE_ORIGIN: baseURL },
  stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true,
});
server.on('error', error => { failure = error; });
server.stdout.on('data', chunk => { logs = (logs + chunk).slice(-10000); });
server.stderr.on('data', chunk => { logs = (logs + chunk).slice(-10000); });
try {
  let response;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (failure) throw failure;
    if (server.exitCode !== null) throw new Error(`Standalone server exited: ${logs}`);
    try {
      response = await fetch(`${baseURL}/api/showcase/health`, { signal: AbortSignal.timeout(1000) });
      break;
    } catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  assert.ok(response, `Standalone server did not start: ${logs}`);
  const healthText = await response.text();
  assert.equal(response.status, 200, `${healthText}\n${logs}`);
  const health = JSON.parse(healthText);
  assert.equal(health.service, 'showcase-local-capture');
  assert.equal(health.mode, 'hosted');
  if (health.ok) {
    const captured = await fetch(`${baseURL}/api/showcase/capture`, {
      method: 'POST', headers: { origin: baseURL, 'content-type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.com/' }), signal: AbortSignal.timeout(90000),
    });
    const text = await captured.text();
    assert.equal(captured.status, 200, `${text}\n${logs}`);
    const data = JSON.parse(text);
    assert.match(data.image, /^data:image\/png;base64,/);
    assert.equal(data.width, 1600);
    console.log('Verified HTTP 200 health and a real public URL capture from the standalone production server.');
  } else {
    assert.equal(health.code, 'browser_missing');
    console.log('Verified HTTP 200 health with an actionable browser-missing response.');
  }
} finally {
  if (server.exitCode === null) {
    const exited = new Promise(resolve => server.once('exit', resolve));
    server.kill();
    await exited;
  }
}
