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

### Recommended Local Playwright Verification Checklist
On your Windows machine with Chromium installed:
1. Run `npm install && npm run dev`
2. Open `http://localhost:5173` (test desktop `1440×900`, `1920×1080`, `1024×768` and mobile `390×844`, `360×740`, tablet `768×1024`).
3. Confirm Foundation appears on load, building grows on scroll down, reverses smoothly on scroll up, and pauses cleanly when stopping.
4. Capture screenshots at `0%` (Foundation), `~36%` (Structure), `~70%` (Finishing), `100%` (Completion — compare against `hero-reference.png`), and mobile `390×844`.
5. Toggle `prefers-reduced-motion: reduce` in DevTools Rendering panel and confirm static completed building + clickable milestone switching.
6. Throttle Network to Slow 3G and verify no blank canvas persists during fast scrolling.
