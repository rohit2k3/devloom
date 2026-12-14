# DevLoom

DevLoom is a free, searchable directory of online developer tools built with Next.js. Use it to inspect JSON, test APIs, generate database schemas and Dart models, and work with text, images, videos, and PDFs. No account is required.

[Browse the live tool directory](https://devloom.xyz/)

## Tool catalog

The directory groups 56 tools into 15 categories. Search by tool name, description, or category, or use the category filters to browse.

| Category | Tools and workflows |
| --- | --- |
| JSON Tools | Format, validate, and minify JSON, or compare two documents side by side. [JSON Formatter](https://devloom.xyz/tools/json-formatter) · [JSON Diff](https://devloom.xyz/tools/json-diff) |
| Web & Networking | Send HTTP requests and inspect responses. [API Tester](https://devloom.xyz/tools/api-tester) |
| Encoding Tools | Encode and decode Base64 and URLs, or inspect JWT headers, payloads, and expiration. |
| Generator Tools | Generate UUIDs, QR codes, placeholder text, slugs, and random strings. |
| Security Tools | Generate passwords and compute SHA hashes from text. |
| Text Tools | Count words, change text case, preview Markdown, compare text, convert binary, and parse URLs. [Markdown Preview](https://devloom.xyz/tools/markdown-preview) |
| HTML Tools | Format and preview HTML, escape entities, and browse color palettes. |
| CSS Tools | Format stylesheets and create linear, radial, or conic gradients. |
| JavaScript Tools | Format JavaScript and TypeScript. |
| Regex Tools | Test regular expressions and inspect matches as you type. |
| Date Tools | Convert Unix timestamps to readable dates and back. |
| Image Tools | Create device mockups, pick colors, and compress, optimize, or resize images. [Device Mockup Generator](https://devloom.xyz/tools/device-mockup-generator) |
| Database Tools | Generate Mongoose schemas, Prisma schemas, and SQL table definitions from JSON, or compare SQL. [MongoDB Schema Generator](https://devloom.xyz/tools/mongodb-schema-generator) · [SQL Table Generator](https://devloom.xyz/tools/sql-schema-generator) |
| Code Generators | Generate Dart models from JSON for Flutter projects. [JSON to Dart Model](https://devloom.xyz/tools/json-to-dart-model) |
| PDF Tools | Merge, split, compress, and edit PDFs. Convert between PDF and Word, Excel, PowerPoint, or image formats. [Merge PDF](https://devloom.xyz/tools/pdf/merge) |
| Video Tools | Turn website screenshots into 1080p videos. [Website Showcase Studio](https://devloom.xyz/tools/website-showcase-studio) |

## Contents

- [Tool catalog](#tool-catalog)
- [Getting started](#getting-started)
- [Website Showcase Studio](#website-showcase-studio)
- [Automatic URL capture](#automatic-url-capture)
- [Docker and VPS deployment](#docker-and-vps-deployment)
- [Website Showcase Studio checks](#website-showcase-studio-checks)
- [Contributing](#contributing)
- [License](#license)

## Getting started

You'll need Node.js and npm. Use the Node.js version specified by the repository, if one is provided. From the repository root, install dependencies and start the development server.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The homepage entry point is `app/page.tsx`.

## Website Showcase Studio

1. Open **Video Tools → Website Showcase Studio** or go to `/tools/website-showcase-studio`.
2. Start with the bundled DevLoom example or upload a full-page PNG, JPG, or WebP screenshot up to 30 MB. Enter the website URL you want to showcase.
3. Choose a template, preview the five scenes, and adjust their duration and scrolling.
4. Record and download the 1080p video. Keep the tab visible during playback and recording. The studio exports MP4 when the browser supports it and WebM otherwise.

The gallery includes **Studio Laptop**, **Classic Browser**, **Aurora** (pastel blooms and camera drift), **Midnight** (a neon browser over a dark grid), **Editorial** (a warm split layout with your domain), **Desktop Monitor**, and **Tablet**. The Laptop, Browser, Monitor, and Tablet buttons select their default designs.

| Control | Behavior |
| --- | --- |
| Template | Applies to all five scenes and the export. Stop playback or recording before switching. |
| Rotation | Starts at 0° and can be adjusted from −20° to +20°. |
| Tablet bezel thickness | Available in Tablet mode, from 8 to 80 px. |
| Template text | Midnight and Editorial let you edit captions, headings, labels, and footers. Turn off **Show captions** to hide the text. |

The studio locks editing controls while recording. Changes invalidate the previous export. Uploaded screenshots and recordings stay in browser memory until you leave the studio. Audio synthesis and video export also run in the browser.

To refresh the bundled full-page desktop screenshot of DevLoom, run:

```bash
node scripts/capture-devloom-sample.mjs
```

### Automatic URL capture

To enable automatic capture during local development, install Chromium from the repository root.

```bash
npm run showcase:setup
```

Add this setting to `.env.local` and restart the development server.

```dotenv
SHOWCASE_CAPTURE_ENABLED=1
```

Open the studio through [http://localhost:3000](http://localhost:3000), choose **Automatic URL**, and click **Capture now**. The Next.js app handles capture directly. It opens the URL in a fresh, logged-out Chromium session with a 1600 px desktop viewport and a maximum page height of 24,000 px. Upload a screenshot if the target site requires login or human verification.

## Docker and VPS deployment

Build and deploy the repository's Dockerfile. The Debian-based image installs Chromium and its system libraries for the non-root application user. It enables hosted automatic capture through the following environment variables.

| Variable | Purpose |
| --- | --- |
| `SHOWCASE_CAPTURE_ENABLED=1` | Enables automatic URL capture. |
| `SHOWCASE_CAPTURE_ALLOW_REMOTE=1` | Enables hosted capture from the deployed domain. |
| `SHOWCASE_ORIGIN` | Sets the public application origin explicitly when the proxy rewrites host or protocol headers. Example value is `https://devloom.xyz`. |

Replace existing containers with containers created from the rebuilt image. The standalone build bundles the full Playwright runtime, including `playwright-core/browsers.json`. The Docker build checks that Playwright loads and that the application user can launch Chromium.

Configure the reverse proxy to forward `Host`, `X-Forwarded-Host`, and `X-Forwarded-Proto`, or set `SHOWCASE_ORIGIN` explicitly. Set a 90-second proxy timeout for capture requests. Check `/api/showcase/health` after deployment. A response with `ok: true` and `mode: "hosted"` indicates that Chromium is available and hosted capture is enabled.

Hosted capture visits public HTTP and HTTPS URLs on ports 80 and 443 from the DevLoom server. Browser requests, including redirects and subresources, pass through a proxy that blocks private and reserved IP addresses and pins DNS results. Local development mode also supports local URLs.

## Website Showcase Studio checks

Run the commands from the repository root. Install Chromium before running browser checks.

| Command | What it checks |
| --- | --- |
| `npm run showcase:check` | Category navigation, scene controls, uploads, themes, mobile layout, cancellation, real video export, and optional local URL capture. Run with DevLoom already running. |
| `npm run showcase:check-templates` | All seven designs and their video exports. |
| `npm run showcase:check-standalone` | Standalone Playwright runtime files, production startup, health, and a capture smoke test. Run after `npm run build`. |
| `npm run showcase:check-network` | Public capture, private-address blocking, and reverse-proxy origin handling. Run against a local instance in hosted mode. Set `SHOWCASE_TEST_URL` to use a different public test URL. |

## Contributing

Bug reports, feature ideas, and pull requests are welcome. For a bug report, include the steps to reproduce it, the expected and actual behavior, and your browser and operating system. For capture issues, include whether you used local or hosted mode.

For a pull request, describe what changed and list the checks you ran. Include screenshots or a short recording for visible changes.

## License

See the repository's license terms for permissions to use, modify, and redistribute the source code.
