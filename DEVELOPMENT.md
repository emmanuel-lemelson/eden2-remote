# Eden Estate Stowe — Developer & Deployment Guide

This guide is curated for future AI assistants (Antigravity) and developers to ensure smooth development, troubleshooting, and deployments for Eden Estate Stowe.

---

## 🌎 Production Deployment Workflow

The application is a **Next.js Static Export (SSG)** deployed to **Cloudflare Pages** under the project name **`eden-preview`** (which serves the production domains `lemelsonestate.com` and `www.lemelsonestate.com`) in Cloudflare account **`lemelsone@gmail.com`** (`912d9bd64db7dac3aa0d53e4de0f67c3`). 

> [!IMPORTANT]
> This project is configured with **`Git Provider: No`** in Cloudflare. 
> Pushing changes to the GitHub repository is excellent for source control but **will not trigger an automatic deployment to production**. You must deploy manually using the Wrangler CLI.

### Step-by-Step Deployment:

1. **Commit your changes**:
   Make sure all your local changes are committed and pushed to GitHub for version control:
   ```bash
   git add .
   git commit -m "feat/fix: descriptive message"
   git push origin main
   ```

2. **Generate the Production Build**:
   Run the Next.js production build command:
   ```bash
   npm run build
   ```
   > [!NOTE]
   > The build compiles all gallery data, optimizes images, and outputs the static assets. Due to the custom production configuration in `next.config.ts`, the compiled output directory is **`.next-prod/`** (not the default `out/` or `.next/`).

3. **Deploy to Cloudflare Pages via Wrangler**:
   Deploy the compiled `.next-prod/` directory directly to Cloudflare Pages:
   ```bash
   CLOUDFLARE_ACCOUNT_ID=912d9bd64db7dac3aa0d53e4de0f67c3 npx wrangler pages deploy .next-prod --project-name=eden-preview --branch=main
   ```

---

## 📊 Analytics (PostHog + Cloudflare Pages Proxy)

The site uses **PostHog** (US Cloud, Project ID `835525`) with a first-party reverse proxy so analytics and session replays stay resilient against ad blockers.

* **Environment variables**: Local configuration lives in `.env.local` (gitignored):
  * `NEXT_PUBLIC_POSTHOG_KEY` — public write-only PostHog project token (`phc_...`)
  * `NEXT_PUBLIC_POSTHOG_UI_HOST` — `https://us.posthog.com`
* **Cloudflare Pages Function proxy**: [functions/ingest/[[path]].js](file:///Users/emmanuel/Developer/eden2/functions/ingest/%5B%5Bpath%5D%5D.js) lives at the repo root (bundled automatically by Wrangler during `wrangler pages deploy .next-prod`). It routes `/ingest/static/*` and `/ingest/array/*` to `us-assets.i.posthog.com` and all other `/ingest/*` traffic to `us.i.posthog.com`, strips cookies, and forwards `cf-connecting-ip` as `x-forwarded-for`.
* **CSP & Heatmap Viewer**: [public/_headers](file:///Users/emmanuel/Developer/eden2/public/_headers) allows `'self'` plus `https://us.posthog.com`, `https://us-assets.i.posthog.com`, and `https://us.i.posthog.com` for the PostHog Toolbar and in-app Heatmap iframe (`frame-ancestors 'self' https://us.posthog.com`).
* **Deployment note**: Multiple Cloudflare accounts are authenticated in Wrangler, so always pass `CLOUDFLARE_ACCOUNT_ID=912d9bd64db7dac3aa0d53e4de0f67c3` for non-interactive deploys.

---

## 🔒 Security & Content Security Policy (CSP)

### Static Headers configuration:
Next.js custom headers in `next.config.ts` do not apply when using `output: "export"`. Instead, all custom HTTP headers (such as HSTS, X-Frame-Options, and Content-Security-Policy) are configured in [public/_headers](file:///Users/emmanuel/eden2/public/_headers) and parsed directly by Cloudflare Pages.

### Common Gotchas & Troubleshooting:
* **External Connections (CORS & CSP)**: If you integrate any new external service, make external API calls, or submit forms (e.g., Formspree), you **must** update the `connect-src` and/or `form-action` directives in [public/_headers](file:///Users/emmanuel/eden2/public/_headers).
* **Formspree Integration**: The contact form in [InquiryForm.tsx](file:///Users/emmanuel/eden2/src/components/InquiryForm.tsx) submits directly to `https://formspree.io/f/mlgvzjrj`. 
  To ensure submissions are not blocked by browser CSP protections, both `connect-src` and `form-action` in the CSP must allow `https://formspree.io`:
  ```http
  connect-src 'self' https://formspree.io; form-action 'self' https://formspree.io;
  ```

---

## 🌦️ Weather Strip & 3D Estate

Two separate sections of the home page:

* [StoweWeather.tsx](src/components/StoweWeather.tsx) is a slim card with the live seven-day National Weather Service forecast ([stowe-weather.ts](src/lib/stowe-weather.ts)).
* [EdenShowcase.tsx](src/components/EdenShowcase.tsx) shows the estate in 3D at one moment: a winter sunset in light snow. There is no 3D library and there are no model or texture files: the live model in [src/lib/eden3d](src/lib/eden3d) is generated in the browser with WebGL2.

How the 3D works:

* `landscape.ts` holds the land: outlines of the ponds, drive and lawns, the ski trails, and real ground heights for Mt. Mansfield and the grounds (USGS 3DEP survey, public domain; outlines traced from USGS aerial photography). Metres, with the house at the centre and Mansfield towards −z.
* `house.ts` and `grounds.ts` build the house, trees and winter planting; `mesh.ts` has the shapes, including settled snow. `textures.ts` draws needles, twigs, noise and clouds.
* `light.ts` sets the sun's place, its colour and the exposure. `shaders.ts` holds the materials, sky and snowfall; `post.ts` the finishing passes.
* `scene.ts` is the renderer and holds the Front, Ponds and Terrace viewpoints. While the view moves it draws quick pictures, at a lower resolution on slow devices. Once the view rests it blends 24 full-resolution renders, each with slightly different sun, skylight and camera, into one finished picture. It then frees the shadow maps and working copies, and draws only the snow, smoke and lamplight, 30 times a second.
* It loads only near the section, pauses off screen, gives way to scrolling, and shows a still picture when visitors prefer reduced motion.

Old and basic phones ([eden-device.ts](src/lib/eden-device.ts)), devices without WebGL2, and any device that is too slow (16 seconds to build the model, or 8 on screen without a picture) get finished pictures of the same three views with live snow on top ([EdenStills.tsx](src/components/EdenStills.tsx)). **After changing how the model looks, remake them** with `node scripts/make-eden-stills.js`; the steps are at the top of that file.

---

## 🖼️ Gallery & Media Pipeline

The project features a high-performance, optimized gallery with customized image rendering and Airbnb/VRBO-ready DSLR aesthetics.

* **Asset Sizing**: Original master images are enhanced/upscaled and normalized to **2400x1600px, 3:2 landscape** aspect ratios.
* **Auto-generation script**: Running `npm run generate-data` runs the `scripts/generate-gallery-data.js` script to scan assets, compute dimensions, generate responsive variants (400w, 800w, 1200w, 1600w, 2000w, 2400w WebPs), and build `src/data/gallery.json`.
* **Swapping Flow**: Refer to [REUSABLE_SWAPPING_PROMPT.md](file:///Users/emmanuel/eden2/REUSABLE_SWAPPING_PROMPT.md) for the batch-optimized image-swapping workflow guidelines.
