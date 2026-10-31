// Exercise the hosted proxy against a real browser and a private canary server.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile, unlink } from 'node:fs/promises';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium, request } from 'playwright';
import ts from 'typescript';

const temporary = new URL(`.showcase-network-${randomUUID()}.mjs`, import.meta.url);
const source = await readFile(new URL('../lib/showcase-studio/public-network.ts', import.meta.url), 'utf8');
await writeFile(temporary, ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText);
let browser, proxy, canary, api;
try {
  const baseURL = process.env.SHOWCASE_TEST_URL || 'http://localhost:3000';
  api = await request.newContext();
  const health = await api.get(`${baseURL}/api/showcase/health`).then(response => response.json());
  assert.equal(health.mode, 'hosted', 'Run the server with SHOWCASE_CAPTURE_ALLOW_REMOTE=1 for these checks.');
  assert.equal(health.ok, true, health.message);
  const { isPublicAddress, resolvePublicAddress, createPublicCaptureProxy } = await import(temporary.href);
  for (const address of ['127.0.0.1', '10.0.0.1', '172.16.1.1', '192.168.1.1', '169.254.169.254',
    '100.64.0.1', '0.0.0.0', '224.0.0.1', '192.0.2.1', '198.18.0.1', '::1', 'fe80::1', 'fc00::1', '::ffff:127.0.0.1']) {
    assert.equal(isPublicAddress(address), false, `${address} must be blocked`);
  }
  for (const address of ['1.1.1.1', '8.8.8.8', '2606:4700:4700::1111']) {
    assert.equal(isPublicAddress(address), true, `${address} must be allowed`);
  }
  await assert.rejects(resolvePublicAddress('localhost'));
  let privateRequests = 0;
  canary = http.createServer((_request, response) => { privateRequests++; response.end('PRIVATE CANARY'); });
  await new Promise(resolve => canary.listen(0, '127.0.0.1', resolve));
  const privateURL = `http://127.0.0.1:${canary.address().port}`;
  proxy = await createPublicCaptureProxy();
  // Match the production browser's proxy configuration, including removal of
  // Chromium's implicit localhost proxy bypass.
  browser = await chromium.launch({
    headless: true, proxy: { server: proxy.server, bypass: '<-loopback>' },
    args: ['--disable-quic', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp'],
  });
  const page = await browser.newPage();
  const publicResponse = await page.goto('https://example.com/', { waitUntil: 'domcontentloaded' });
  assert.equal(publicResponse.status(), 200);
  assert.match(await page.title(), /Example Domain/);
  await page.evaluate(url => {
    const image = document.createElement('img');
    image.src = url + '/image.png';
    document.body.append(image);
    void fetch(url + '/fetch').catch(() => {});
  }, privateURL);
  const blocked = await page.goto(privateURL, { waitUntil: 'domcontentloaded' });
  assert.equal(blocked.status(), 403);
  assert.equal(privateRequests, 0);
  console.log('Verified public HTTPS capture and blocked private IPs, localhost bypass, and private subresources.');

  const post = (url, headers = {}) => api.post(`${baseURL}/api/showcase/capture`, {
    headers: { origin: new URL(baseURL).origin, ...headers }, data: { url },
  });
  for (const url of [privateURL, 'http://169.254.169.254/latest/meta-data/', 'http://[::1]/', 'http://2130706433/', 'file:///etc/passwd', 'https://example.com:444/']) {
    const response = await post(url);
    assert.equal(response.status(), 400, `${url}: ${await response.text()}`);
  }
  const captured = await post('https://example.com/', {
    origin: 'https://devloom.xyz', 'x-forwarded-host': 'devloom.xyz', 'x-forwarded-proto': 'https',
  });
  assert.equal(captured.status(), 200, await captured.text());
  assert.match((await captured.json()).image, /^data:image\/png;base64,/);
  const foreign = await post('https://example.com/', { origin: 'https://unrelated.example' });
  assert.equal(foreign.status(), 403);
  const oversized = await api.post(`${baseURL}/api/showcase/capture`, {
    headers: { origin: new URL(baseURL).origin, 'content-type': 'application/json' },
    data: JSON.stringify({ url: 'https://example.com/', extra: 'x'.repeat(17000) }),
  });
  assert.equal(oversized.status(), 413);
  assert.equal(privateRequests, 0);
  console.log('Verified hosted API public captures, private URL rejection, and HTTPS reverse-proxy origin handling.');
} finally {
  await browser?.close();
  await api?.dispose();
  await proxy?.close();
  if (canary) await new Promise(resolve => canary.close(resolve));
  await unlink(fileURLToPath(temporary));
}
