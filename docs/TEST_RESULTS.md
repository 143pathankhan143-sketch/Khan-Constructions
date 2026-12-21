# Khan Constructions — Phase 1 & Phase 2 Verification & Test Results

Date: `2026-12-21`

## 1. Asset Archive Extraction & Validation
Executed safe Python extraction script on both `Khan_Constructions_Website_Frames_1.zip` and `Khan_Constructions_Website_Frames_2.zip` (both originals preserved untouched):
- Unsafe path / traversal entries: `0`
- Extracted frames: `240` (`frame_0001.webp` to `frame_0240.webp`)
- Sequential gap check: **PASS** (exact match `0001..0240`, no duplicates)
- Invalid / zero-byte WebP frames: `0`
- Resolution across all 240 frames: `1280 × 720` (uniform)
- Total sequence size: `26.84 MB` (min `79.1 KB`, max `142.9 KB`, avg `114.5 KB`)
- UTF-8 BOM in source `manifest.json`: **Detected (`true`)** and stripped cleanly when writing `public/assets/construction/manifest.json`
- Archive `README.md` preserved at `docs/archive-readme.md`

## 2. Automated Checks Executed in Sandbox
| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Vitest unit & component tests | `npm test` | **PASS** (`4` files, `19` tests passed) |
| Production build | `npm run build` | **PASS** (`dist/index.html`, JS `411.50 kB` gzip `136.61 kB`, CSS `60.41 kB` gzip `21.83 kB`, `240` frames + `manifest.json` copied to `dist/`) |
| Live HTTP asset check | Python `urllib` against `http://127.0.0.1:5173` | **PASS** (`/` 200 OK with frame preload; `manifest.json` 200 `application/json` without BOM; all `240/240` frames returned HTTP 200 `image/webp`) |

Note: Final re-verification results after the 3 polish edits (mobile sparse keyframe budget, 1px dot-to-line centering, desktop `max-w-[600px]`, `scroll-mt` offset) are updated after running the suite again.

## 3. Vitest Coverage Summary
- `tests/frameMapping.test.ts` (6 tests): Filename formatting, monotonic forward clamping & calibration (`0 -> 1`, `0.15 -> 22`, `0.57 -> 133`, `0.83 -> 198`, `1 -> 240`), inverse frame→progress mapping, exact stage boundaries, desktop cover vs portrait mobile contain aspect-ratio preservation, direction-aware prefetch windows.
- `tests/frameCache.test.ts` (3 tests): Bounded capacity enforcement & protected-frame preservation on eviction, nearest-cached frame fallback lookup, clean cache clear.
- `tests/frameLoader.test.ts` (5 tests): UTF-8 BOM stripping, in-flight request deduplication, concurrency cap enforcement, retry recovery on transient error, abort/disposal cleanup.
- `tests/heroComponents.test.tsx` (5 tests): Header future-section honest milestone notice & working links, mobile menu open/Esc close, HeroStory exact Stage 1/Stage 4 copy with single semantic `<h1>`, ConstructionProgress completion label & jump callback, ContactCTA verified phone/WhatsApp/address links.

## 4. Browser Automation / Screenshot Limitation (Honest Report)
This sandbox environment **does not include a preinstalled Chromium/Firefox/Playwright browser binary**, and outbound network access is restricted to GitHub, npm, and PyPI only (Playwright browser CDNs are unreachable).

Because of this environment constraint, the following items **were not executed in a real browser here** and must be checked on a local machine with Chromium/Playwright or Chrome DevTools:
- Real-browser visual screenshots (`foundation`, `structure`, `finishing`, `completed`, `mobile 360px/390px`)
- Visual side-by-side comparison of rendered Stage 4 against `hero-reference.png`
- Measured FPS / scroll-jank profiling and heap memory traces during continuous forward/reverse wheel/touch scrubbing
- Slow-3G network throttling test in Chrome DevTools
- Live verification of responsive layout overflow at `360px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`
- WhatsApp number delivery verification (link uses supplied `+91 9730785397`, unverified)

## 5. Phase 2 Verification Run (`2026-12-21`)
| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Vitest unit & component tests | `npm test` | **PASS** (`5` files, `23` tests passed — includes `tests/phase2Sections.test.tsx`) |
| Production build | `npm run build` | **PASS** (built in `3.19s`; JS `454.35 kB` gzip `147.20 kB`, CSS `66.29 kB` gzip `22.76 kB`) |

Phase 2 component test coverage (`tests/phase2Sections.test.tsx` + updated `tests/heroComponents.test.tsx`):
- `Header`: all 6 nav items route live sections (`available: true`), mobile drawer open/Esc close
- `ServicesSection`: exact 20 verified services rendered, category filter counts (`8` / `5` / `7` / `20`), `Request Inquiry` callback
- `ProcessSection`: 4 execution phases and exact `View Stage in Interactive Hero` jump progress
- `ProjectsShowcaseSection`: verified record counters, illustrative-concept badge, lightbox modal open + `ArrowRight` + `Escape` close
- `AboutSection`: verified owner, address, and `tel:` link with zero fabricated claims
- `ContactCTA`: dynamic WhatsApp inquiry draft updates with user name & pre-selected service, honest client-side notice (`no details are stored on any server`)

Note: Chromium/Playwright browser binary remains unavailable in this sandbox environment, so live visual screenshots and DevTools FPS/overflow checks should be executed locally.

## 6. Real Portfolio & Founder Portrait Update (`2026-12-21`)
- Audited `Construction images.zip`: `97` JPGs (`0` unsafe paths), `93` unique after SHA256 deduplication (`4` exact duplicates skipped). Visually reviewed all `93` via contact sheets plus full-resolution inspection of candidates. Excluded images containing third-party designer credits/phone watermarks (`#01`, `#21`, `#96`).
- Curated & optimized `12` watermark-free images into `public/assets/portfolio/` (`1.81 MB` total, max `1280px`, EXIF stripped, quality `86`): `2` Completed Buildings, `7` On-Site Execution photos, and `3` 3D Elevation Designs (clearly labeled as renders, not site photographs).
- Optimized uploaded studio portrait `file_0000000091f88211a083d4cb75f97d73.png` (`1.67 MB`) into `public/assets/founder/ismail-khan.jpg` (`96.8 KB`, max `1000×1250`, quality `88`) while keeping both root originals untouched.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Vitest unit & component tests | `npm test` | **PASS** (`5` files, `23` tests passed in `4.51s`) |
| Production build | `npm run build` | **PASS** (built in `3.01s`; CSS `70.51 kB` gzip `23.34 kB`, JS `460.59 kB` gzip `148.89 kB`) |
| Live HTTP asset check | Python `urllib` against `http://127.0.0.1:5173` | **PASS** (`14/14` endpoints returned HTTP 200: `/`, `ismail-khan.jpg`, and all `12` portfolio JPGs) |

## 7. Phase 3 Finishing Verification Run (`2026-12-21`)
- Added Open Graph/Twitter metadata, verified `GeneralContractor` JSON-LD schema, `public/robots.txt`, custom dark/bronze scrollbar tokens, sticky mobile `Call Now` / `WhatsApp` quick-action bar, 3-stage real on-site progression strip, modal/drawer body scroll lock, lightbox focus restoration, clipboard fallback with `aria-live="polite"`, and removed dead `CONCEPT_GALLERY_FRAMES` export.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Vitest unit & component tests | `npm test` | **PASS** (`6` files, `27` tests passed in `5.92s` — includes `tests/finishing.test.tsx`) |
| Production build | `npm run build` | **PASS** (built in `3.10s`; `dist/index.html` `3.63 kB`, CSS `72.47 kB` gzip `23.66 kB`, JS `467.12 kB` gzip `150.45 kB`) |
| Live HTTP asset check | Python `urllib` against `http://127.0.0.1:5173` | **PASS** (`/`, `/robots.txt`, `completed-modern-duplex.jpg`, `ismail-khan.jpg` returned HTTP 200) |

## 8. Process Section Removal & Copy Cleanup (`2026-12-21`)
- Removed redundant disclaimer/meta labels across the site (retaining the single subtle footer note `"Hero visuals are architectural concepts."`).
- Completely removed `Our Process` (`src/sections/ProcessSection.tsx`, `src/data/processPhases.ts`, `#our-process` nav links, scroll-spy entry, and tests). `grep` confirmed zero leftover references in `src/` and `tests/`.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Vitest unit & component tests | `npm test` | **PASS** (`6` files, `26` tests passed in `5.87s`) |
| Production build | `npm run build` | **PASS** (built in `3.19s`; CSS `71.52 kB` gzip `23.52 kB`, JS `459.26 kB` gzip `148.45 kB`) |

## 9. Official Floating WhatsApp Button (`2026-12-21`)
- Added `src/components/WhatsAppIcon.tsx` (official WhatsApp vector mark) and `src/components/FloatingWhatsApp.tsx` (official `#25D366` floating action button: always visible bottom-right on desktop, visible on mobile hero/contact and hidden while `MobileActionBar` is shown mid-page).
- Replaced generic `MessageCircle` icon with `WhatsAppIcon` across `MobileActionBar.tsx`, `Header.tsx`, and `ContactCTA.tsx`.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Vitest unit & component tests | `npm test` | **PASS** (`6` files, `27` tests passed in `5.80s`) |
| Production build | `npm run build` | **PASS** (built in `3.40s`; CSS `75.00 kB` gzip `24.11 kB`, JS `461.72 kB` gzip `149.44 kB`) |

## 10. SiteSpeak AI Audit Optimization — SSG Prerendering, Technical SEO & Mobile Polish (`2026-12-21`)
- **Build-Time Static Prerendering (SSG) & Hydration:** Added `src/entry-server.tsx` (`renderToString`), `scripts/prerender.mjs` (validates exactly 1 `<h1>`, readable plain text >= 1,000 chars, required business facts, strips duplicate hoisted `<link rel="preload">`), and `hydrateRoot` in `src/main.tsx`. Production `dist/index.html` now ships `138.4 KB` (`10,317` readable text characters) BEFORE JavaScript runs.
- **SSR Hydration Safety:** Made `useReducedMotion`, `useScrollReveal` (defaults visible `true` so zero sections are hidden in SSR or no-JS), `HeroSection` (single deterministic `<h1>`), `assetUrl`, and footer copyright year (`2026`) SSR-deterministic.
- **Technical SEO & AI Readiness:** Exact title (`Khan Constructions | Construction Contractor in Latur`), meta description, canonical URL (`https://143pathankhan143-sketch.github.io/Khan-Constructions-Website/`), non-duplicative OG/Twitter tags, `public/favicon.svg`, `public/sitemap.xml`, `public/robots.txt` (`Sitemap:` directive), `public/llms.txt`, and validated JSON-LD `@graph` (`WebSite` + `GeneralContractor` + `hasOfferCatalog` with all `26` capabilities — zero fabricated ratings/reviews/hours/certifications).
- **Semantic HTML & 26 Owner-Provided Capabilities:** Converted nav links/CTAs to real `<a href="#...">` anchors, wrapped contact blocks in `<address>`, portfolio cards in `<article>`, and expanded `src/data/services.ts` from 20 to all 26 capabilities across 4 scannable categories (`7 + 7 + 5 + 7`).
- **Mobile Hero Spacing & Sharpness:** Fixed excessive mobile vertical void (`order-3` switched from `justify-center` to `justify-start pt-3.5 sm:pt-5`, removed heavy horizontal vignette on `kc-canvas-stage-blend`, raised `maxDprMobile` from `1.5` to `2` in `canvasRenderer.ts`, kept `400vh` ScrollTrigger pin intact).
- **Local Preview & Validation:** Verified `12/12` endpoints HTTP 200 on `npm run preview` (`http://127.0.0.1:4173`), JSON-LD valid, `17` SSR images with `0` missing `alt`, `0` unprefixed `/assets/` leaks under GitHub Pages base, `0` broken hash links, and `0` stray `<link>` tags inside `#root`.

### Recommended Local Playwright Verification Checklist
On your Windows machine with Chromium installed:
1. Run `npm install && npm run dev`
2. Open `http://localhost:5173` (test desktop `1440×900`, `1920×1080`, `1024×768` and mobile `390×844`, `360×740`, tablet `768×1024`).
3. Confirm Foundation appears on load, building grows on scroll down, reverses smoothly on scroll up, and pauses cleanly when stopping.
4. Capture screenshots at `0%` (Foundation), `~36%` (Structure), `~70%` (Finishing), `100%` (Completion — compare against `hero-reference.png`), and mobile `390×844`.
5. Toggle `prefers-reduced-motion: reduce` in DevTools Rendering panel and confirm static completed building + clickable milestone switching.
6. Throttle Network to Slow 3G and verify no blank canvas persists during fast scrolling.
