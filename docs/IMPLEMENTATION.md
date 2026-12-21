# Khan Constructions — Phase 1 & Phase 2 Implementation Documentation

## Phase 1 (Scroll-Controlled Hero)
- Pinned `400vh` HTML5 Canvas 2D hero driven by GSAP ScrollTrigger + Lenis smooth scrolling on a single coordinated `gsap.ticker` clock.
- 240 validated WebP frames (`1280 × 720`, `26.84 MB` total) extracted safely from both ZIP archives with UTF-8 BOM stripped from `manifest.json`.
- Progressive loader with bounded decoded-frame caching (`18` desktop / `8` mobile), `ImageBitmap.close()` disposal, request deduplication, concurrency cap, retries, and direction-aware prefetching.
- Calibrated piecewise-linear scroll mapping: Foundation (`0–15%` → `1–22`), Structure (`15–57%` → `22–133`), Finishing (`57–83%` → `133–198`), Completion (`83–100%` → `198–240`).
- Mobile/portrait tablet (`< 1024px`) uncropped `16:9` canvas stage + `prefers-reduced-motion` static fallback.

## Phase 2 (Complete Website Sections)
All 6 primary header navigation items are now live sections with `IntersectionObserver` scroll-spy and `scroll-mt` offset for the sticky header:

1. **Services (`#services` — `src/sections/ServicesSection.tsx`, `src/data/services.ts`)**
   - All **20 exact verified services** listed with hairline architectural borders, Lucide icons, concise factual scope summaries, and direct per-service WhatsApp links + `"Request Inquiry"` button that pre-selects the service inside the Contact composer.
   - Underline category filter tabs: `All Services (20)`, `Construction & Finishing (8)`, `Planning & Estimation (5)`, `Site & Quality Control (7)`.
2. **Our Process (`#our-process` — `src/sections/ProcessSection.tsx`, `src/data/processPhases.ts`)**
   - Four alternating editorial rows mirroring the Hero journey (`Planning & Foundation`, `Structural Construction`, `Masonry & Finishing`, `Safety, Review & Handover`), displaying real local frames (`frame_0001`, `frame_0065`, `frame_0160`, `frame_0240`) with `"View Stage in Interactive Hero"` smooth scroll jump buttons.
3. **Projects / Concept Gallery (`#projects` — `src/sections/ProjectsShowcaseSection.tsx`)**
   - Verified track record strip (`30+ Years`, `500+`, `Latur, Maharashtra`) — zero invented client names, fake site photos, or unverified reviews.
   - Interactive 6-frame illustrative construction concept gallery (`frame_0001`, `0036`, `0100`, `0135`, `0175`, `0240`) with keyboard-accessible lightbox modal (`Escape`, `ArrowLeft`, `ArrowRight`), explicitly labeled as **"Illustrative Concept · Not a Client Project."**
4. **About (`#about` — `src/sections/AboutSection.tsx`)**
   - Typographic architectural founder panel (`30+`, `Ismail Khan`, `Construction Contractor`, `Teli Galli, Latur, Maharashtra, India`, `+91 9730785397`) with no fabricated portrait photography.
   - Grounded narrative and 4 execution pillars derived strictly from the verified services list.
5. **Contact & Inquiry Composer (`#contact` — `src/components/ContactCTA.tsx`)**
   - Verified Call (`tel:+919730785397`) and WhatsApp CTA buttons plus client-side **WhatsApp Inquiry Draft Composer** (name, site location, service dropdown covering all 20 services, brief scope notes → live `wa.me/919730785397?text=...` URL + Copy Draft button). Zero fake server-side form submission.
   - Full architectural footer with quick section navigation and illustrative-concept disclosure.

## Subtle Reveal Animations
- `src/hooks/useScrollReveal.ts` + `.kc-reveal` CSS classes fade sections in softly on scroll using `IntersectionObserver`. Automatically renders content immediately visible if `prefers-reduced-motion: reduce` is enabled or `IntersectionObserver` is unavailable.
