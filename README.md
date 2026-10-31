This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Website Showcase Studio

Find **Website Showcase Studio** under **Video Tools**, or open
`/tools/website-showcase-studio`. Upload a full-page PNG, JPG, or WebP screenshot
(up to 30 MB), enter the URL to animate, and choose a template from the gallery.
Preview the five scenes, adjust duration and scrolling, then create and download
a 1080p video. Audio is synthesized in the browser. Exports use MP4 when supported,
otherwise WebM. Keep the tab visible during playback and recording.

Seven templates are included: **Studio Laptop**, **Classic Browser**, **Aurora**
(pastel blooms and camera drift), **Midnight** (a neon browser over a dark grid),
**Editorial** (a warm split layout with your domain), **Desktop Monitor**, and
**Tablet**. Template selection updates every scene and the exported video.
The Laptop, Browser, Monitor, and Tablet buttons switch to their default designs.
Templates are locked during playback and recording; stop the run to change designs.
All frames start straight at **0°**, with no automatic rotation. Use the
**Rotation** slider to set an angle from −20° to +20°. Tablet mode also exposes
a **Tablet bezel thickness** slider (8–80 pixels). Midnight and Editorial show
**Template text** fields for their captions, headings, labels, and footers; turn
off **Show captions** to hide them. These controls update the preview and video,
and stay locked while recording. Changes invalidate the previous export.
Run `npm run showcase:check-templates` to check all designs and their video exports.

The included DevLoom example works immediately. Screenshots and recordings remain
in browser memory and are released when leaving the tool.

The sample image is a full-page desktop capture of `https://devloom.xyz/`.
Run `node scripts/capture-devloom-sample.mjs` to refresh the bundled screenshot.

For **automatic URL capture in local development**, install Chromium:

```bash
npm run showcase:setup
```

Set `SHOWCASE_CAPTURE_ENABLED=1` in `.env.local`, restart DevLoom, and open the
studio through `http://localhost:3000`. Select **Automatic URL** and **Capture now**.
The Next.js app runs capture directly; the old server on port 4173 is unnecessary.
Capture uses a fresh logged-out browser, with a 1600px desktop viewport and a
24,000px page-height limit. Sites requiring login or human verification may need
a manually uploaded screenshot.

### Docker / VPS deployment

Rebuild and redeploy the updated Dockerfile. It uses Debian and installs Chromium
and its system libraries for the non-root application user. The image enables
`SHOWCASE_CAPTURE_ENABLED=1` and `SHOWCASE_CAPTURE_ALLOW_REMOTE=1`, so automatic
URL capture works on your deployed domain as well as localhost. Existing running
containers must be replaced with the rebuilt image; restarting an old image will
not install Chromium or update the capture code.

The standalone build explicitly includes Playwright's complete runtime packages,
including `playwright-core/browsers.json`. The Docker build checks that Playwright
loads and that the application user can access Chromium before publishing an image.
After `npm run build`, run `npm run showcase:check-standalone` to check the traced
runtime files and start an isolated production server for a health/capture smoke test.

If your reverse proxy changes host/protocol headers, forward `Host`,
`X-Forwarded-Host`, and `X-Forwarded-Proto`, or set
`SHOWCASE_ORIGIN=https://devloom.xyz` in the container environment. Give capture
requests a 90-second proxy timeout. Check `/api/showcase/health`; `ok: true` and
`mode: "hosted"` mean the browser is installed and hosted capture is enabled.

After deploying, run `npm run showcase:check-network` against a locally running
instance in hosted mode to verify public captures, private-address blocking, and
reverse-proxy origin handling. Set `SHOWCASE_TEST_URL` to test a different address.

Hosted capture supports public HTTP/HTTPS websites on ports 80 and 443. All
browser connections, including redirects and subresources, go through a proxy
that blocks private/reserved IP addresses and pins DNS results to prevent
requests reaching your VPS's internal services. Local development mode can still
capture local websites. Screenshot uploads, audio, and video export stay in the
user's browser; automatic URL capture visits the URL on the DevLoom server.

With DevLoom running and Chromium installed, run `npm run showcase:check` for
browser checks covering category navigation, scene controls, uploads, themes,
mobile layout, cancellation, real video export, and optional local URL capture.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
