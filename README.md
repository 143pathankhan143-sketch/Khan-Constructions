# Khan Constructions Website — Phase 1 (Scroll-Controlled Hero)

Premium architectural scroll-controlled hero website for **Khan Constructions** (Ismail Khan, Latur, Maharashtra), built with React, TypeScript, Vite, Tailwind CSS, GSAP ScrollTrigger, Lenis smooth scrolling, and HTML5 Canvas 2D over a 240-frame WebP construction time-lapse.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Scripts

- `npm run dev` — Start Vite development server (`0.0.0.0:5173`)
- `npm run typecheck` — Run TypeScript type check (`tsc -b --noEmit`)
- `npm run lint` — Run ESLint checks
- `npm test` — Run Vitest unit & component tests
- `npm run build` — Create production build in `dist/`
- `npm run preview` — Preview production build locally

## Original Assets Preserved

- `Khan_Constructions_Website_Frames_1.zip` (preserved untouched)
- `Khan_Constructions_Website_Frames_2.zip` (preserved untouched)
- `hero-reference.png` (approved design reference, preserved untouched)
- `Construction images.zip` (real building/project photos & supplied 3D elevation designs, preserved untouched)
- `file_0000000091f88211a083d4cb75f97d73.png` (founder portrait master image, preserved untouched)
- Extracted hero frames: `public/assets/construction/frames/frame_0001.webp` .. `frame_0240.webp`
- Clean manifest: `public/assets/construction/manifest.json`
- Curated portfolio assets: `public/assets/portfolio/` (12 optimized JPGs, `1.81 MB` total)
- Optimized founder portrait: `public/assets/founder/ismail-khan.jpg` (`96.8 KB`)

## Documentation

- `docs/IMPLEMENTATION.md` — Architecture, scroll-to-frame calibration, memory budget
- `docs/TEST_RESULTS.md` — Asset validation, automated checks, and browser testing notes
- `docs/archive-readme.md` — Original README extracted from the frame archive

## Milestone Scope Notice

This repository implements **Phase 1, Phase 2 & Phase 3 (Finishing)**:
- **Phase 1:** Sticky header, scroll-controlled 240-frame WebP hero, progress bar, responsive mobile hero, and verified contact details.
- **Phase 2:** Complete 20-service capabilities directory with category filtering, curated 12-item real project portfolio (`Completed Buildings`, `On-Site Execution`, `3D Elevation Designs`) with keyboard-accessible uncropped lightbox, About section featuring Ismail Khan's real studio portrait, and client-side WhatsApp Project Inquiry Composer (`+91 9730785397`, `Teli Galli, Latur, Maharashtra, India`).
- **Phase 3 (Finishing):** Clean luxury copy (redundant disclaimers removed; `Our Process` section removed per owner request leaving 5 live sections: `Home`, `Services`, `Projects`, `About`, `Contact`), Open Graph / WhatsApp link preview tags, verified `GeneralContractor` JSON-LD structured data, `robots.txt`, sticky mobile `Call Now` / `WhatsApp` quick-action bar, 3-stage real build progression strip, modal/mobile-drawer scroll lock, lightbox focus restoration, clipboard fallback with `aria-live` feedback, and custom dark/bronze scrollbars.

The hero scroll sequence represents architectural concept visuals, while `#projects` presents curated site photographs and supplied 3D elevation designs labeled honestly by category (`Completed`, `On-Site`, `3D Design`). No fake testimonials, invented certifications, or server-side submissions are included.
