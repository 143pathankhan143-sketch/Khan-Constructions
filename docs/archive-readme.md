# Khan Constructions - Scroll-Controlled Construction Sequence

A premium, Apple-style scroll-driven time-lapse built from **240 individually
extracted WebP frames** (1280 x 720, 24 fps, 10.03 s source).

- **Frames:** `frame_0001.webp` to `frame_0240.webp` (240 files, sequential, no gaps)
- **Format:** WebP, quality 90, compression level 6
- **Total size:** 26.84 MB (average 114.5 KB per frame)
- **Full resolution:** 1280 x 720 - no cropping, no stretching, no interpolation
- **Colour:** converted from limited-range (TV) YUV to RGB before WebP encoding, so
  the sky gradients and facade tones render exactly as they do in the source video

---

## 1. Folder structure

```
Khan_Constructions_Frames/
  frame_0001.webp
  frame_0002.webp
  ...
  frame_0240.webp
  manifest.json
  README.md
```

Copy the `frame_*.webp` files into your web project, for example `public/frames/`.

---

## 2. React component (HTML5 Canvas)

Render one frame per scroll position. Canvas gives sub-millisecond frame swaps
with zero layout thrash, which is what makes the scrub feel native.

```jsx
import { useEffect, useRef, useState } from "react";

const TOTAL_FRAMES = 240;
const framePath = (i) => `/frames/frame_${String(i).padStart(4, "0")}.webp`;

export default function ConstructionSequence() {
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const [loaded, setLoaded] = useState(false);

  // 1. Preload every frame once and keep the decoded images in memory
  useEffect(() => {
    let cancelled = false;
    const imgs = [];
    let done = 0;

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = framePath(i);
      img.onload = () => {
        if (cancelled) return;
        if (++done === TOTAL_FRAMES) setLoaded(true);
      };
      imgs.push(img);
    }
    imagesRef.current = imgs;

    return () => { cancelled = true; };
  }, []);

  // 2. Draw a frame, scaled "cover" so the aspect ratio is never distorted
  const draw = (index) => {
    const canvas = canvasRef.current;
    const img = imagesRef.current[index];
    if (!canvas || !img || !img.complete) return;

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;

    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const scale = Math.max(cssW / img.naturalWidth, cssH / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (cssW - dw) / 2, (cssH - dh) / 2, dw, dh);
  };

  useEffect(() => {
    if (!loaded) return;
    draw(0);
    const onResize = () => draw(0);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [loaded]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100vh", display: "block" }}
      aria-label="Construction time-lapse"
    />
  );
}
```

---

## 3. GSAP ScrollTrigger + Lenis (the scroll scrub)

Pin a tall section, map scroll progress (0 to 1) onto the frame index, and let
Lenis own the scroll so the scrub stays perfectly smooth.

```bash
npm i gsap lenis
```

```jsx
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 240;

export default function useScrollSequence(canvasRef, imagesRef) {
  const frameObj = useRef({ frame: 0 });

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    const onScroll = () => ScrollTrigger.update();
    const raf = (time) => lenis.raf(time * 1000);

    lenis.on("scroll", onScroll);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const draw = (i) => {
      const img = imagesRef.current[Math.round(i)];
      const canvas = canvasRef.current;
      if (!img || !canvas || !img.complete) return;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    };

    const ctx = gsap.context(() => {
      gsap.to(frameObj.current, {
        frame: TOTAL_FRAMES - 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".sequence-section",
          start: "top top",
          end: "+=1000%",
          scrub: 0.5,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => draw(self.progress * (TOTAL_FRAMES - 1)),
        },
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
}
```

**Tip:** use `scrub: 0.5` instead of `scrub: true` so the scrub has a short,
premium "weight" rather than tracking the wheel frame for frame.

**Tip:** `end: "+=1000%"` means the pin lasts ten viewport heights for 240
frames, which is roughly one frame per 40px of scroll. Shorten it for a faster
build, lengthen it for a more deliberate reveal.

---

## 4. Plain HTML5 Canvas (no framework)

```html
<canvas id="seq" style="width:100%;height:100vh;display:block"></canvas>
<script>
  const TOTAL = 240;
  const imgs = [];
  let loaded = 0;

  for (let i = 1; i <= TOTAL; i++) {
    const img = new Image();
    img.src = `frames/frame_${String(i).padStart(4, "0")}.webp`;
    img.onload = () => { loaded++; if (loaded === TOTAL) render(0); };
    imgs.push(img);
  }

  const canvas = document.getElementById("seq");
  const ctx = canvas.getContext("2d");

  function render(index) {
    const img = imgs[index];
    if (!img || !img.complete) return;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  window.addEventListener("scroll", () => {
    const max = document.body.scrollHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    render(Math.round(p * (TOTAL - 1)));
  }, { passive: true });
</script>
```

---

## 5. Performance notes for this exact sequence

| Item | Value |
| --- | --- |
| Frames | 240 |
| Resolution | 1280 x 720 |
| Format | WebP q90 |
| Total payload | 26.84 MB |
| Average frame | 114.5 KB |
| Largest frame | 142.9 KB |

- **Preload in order, then unlock scroll.** This sequence decodes comfortably on a
  16 GB laptop, but mobile Safari caps canvas memory, so serve a narrower
  (640 px wide) variant to phones and keep the full 1280 px set for desktop.
- **Decode once, reuse forever.** `img.complete` plus `drawImage` is far cheaper
  than swapping `img.src`, which forces a re-decode on every scroll tick.
- **Never animate `background-position`** and never assign `img.src` inside a
  scroll handler; both cause per-frame decodes and visible stutter.
- **Size the canvas once** to viewport multiplied by devicePixelRatio, not on
  every draw call.
- **Preload the first frame in the document head** so the hero never flashes
  empty:

```html
<link rel="preload" as="image" href="/frames/frame_0001.webp" />
```

- **Cache aggressively.** These frames are immutable, so serve them with
  `Cache-Control: public, max-age=31536000, immutable`.

---

## 6. Quality and integrity

Every source frame was extracted with `-fps_mode passthrough`, so no frames were
dropped, duplicated or interpolated. Resolution, aspect ratio and colour were
preserved, and no watermark, text or branding was added.

The sequence contains exactly **240 frames**, verified against the source video's
decoded frame count of **240**. All 240 files were fully decoded again after
extraction with zero errors, filenames run sequentially from `frame_0001.webp` to
`frame_0240.webp` with no gaps, and every frame is 1280 x 720.

Narrative checkpoints:

| Frame | Content |
| --- | --- |
| `frame_0001.webp` | Excavated plot with reinforced concrete foundation and rebar columns at dusk |
| `frame_0121.webp` | Multi-storey concrete frame, scaffolding and partial facade under construction |
| `frame_0240.webp` | Completed illuminated luxury building with finished landscaping |
