import { useEffect, useRef, type RefObject } from 'react';
import type MatterTypes from 'matter-js';

export interface FallingFooterOptions {
  /** Seconds after pieces settle (and user stops interacting) before auto-restoring. */
  restoreDelay?: number;
  gravity?: number;
  bounciness?: number;
  scatter?: number;
  stagger?: number;
  order?: 'random' | 'sequence' | 'center' | 'together';
  draggable?: boolean;
  mouseConstraintStiffness?: number;
  cursorPush?: number;
  reducedMotion?: boolean;
}

interface Piece {
  element: HTMLElement;
  body: MatterTypes.Body;
  w: number;
  h: number;
  x0: number;
  y0: number;
  px: number;
  py: number;
  pa: number;
  dx: number;
  dy: number;
  da: number;
  at: number;
  released: boolean;
  knocked?: boolean;
  pushed?: number;
}

type MatterNamespace = typeof MatterTypes;

const STEP = 1000 / 120;
const WALL = 400;
const SPRING =
  'linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);

const springEase = () =>
  typeof CSS !== 'undefined' && CSS.supports?.('transition-timing-function', 'linear(0, 1)')
    ? SPRING
    : 'cubic-bezier(0.34, 1.4, 0.64, 1)';

/**
 * Turns all `[data-fall-piece]` elements inside a footer container into
 * interactive Matter.js physics bodies whenever a user hovers or touches the
 * `[data-fall-trigger]` element (e.g. "Hero visuals are architectural concepts.").
 *
 * After pieces settle (and user stops dragging/pushing), every element springs
 * smoothly back to its exact original layout after `restoreDelay` seconds.
 * Lazily preloads `matter-js` only when the footer nears the viewport so the
 * initial bundle size and Lighthouse score stay untouched.
 */
export function useFallingFooter(
  containerRef: RefObject<HTMLElement | null>,
  {
    restoreDelay = 5,
    gravity = 1,
    bounciness = 0.28,
    scatter = 0.42,
    stagger = 0.035,
    order = 'random',
    draggable = true,
    mouseConstraintStiffness = 0.35,
    cursorPush = 0.55,
    reducedMotion = false,
  }: FallingFooterOptions = {},
): void {
  const settingsRef = useRef({
    restoreDelay,
    gravity,
    bounciness,
    scatter,
    stagger,
    order,
    draggable,
    mouseConstraintStiffness,
    cursorPush,
    reducedMotion,
  });

  settingsRef.current = {
    restoreDelay,
    gravity,
    bounciness,
    scatter,
    stagger,
    order,
    draggable,
    mouseConstraintStiffness,
    cursorPush,
    reducedMotion,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const triggerEl = container.querySelector<HTMLElement>('[data-fall-trigger]');

    let disposed = false;
    let loading = false;
    let matterLib: MatterNamespace | null = null;
    let phase: 'idle' | 'falling' | 'restoring' = 'idle';
    let engine: MatterTypes.Engine | null = null;
    let pieces: Piece[] = [];
    let walls: MatterTypes.Body[] = [];
    let drag: { constraint: MatterTypes.Constraint; body: MatterTypes.Body; id: number } | null =
      null;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let accumulator = 0;
    let quietSince: number | null = null;
    let visible = true;
    let needsExitBeforeRetrigger = false;
    let lastBounciness: number | null = null;
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, time: 0 };

    const isMotionReduced = () =>
      settingsRef.current.reducedMotion || prefersReducedMotion();

    const preloadMatter = (onReady?: (lib: MatterNamespace) => void) => {
      if (isMotionReduced() || disposed) return;
      if (matterLib) {
        onReady?.(matterLib);
        return;
      }
      if (loading) return;
      loading = true;
      import('matter-js')
        .then((mod) => {
          loading = false;
          if (disposed) return;
          matterLib = (mod.default ?? mod) as unknown as MatterNamespace;
          onReady?.(matterLib);
        })
        .catch(() => {
          loading = false;
        });
    };

    const local = (clientX: number, clientY: number) => {
      const box = container.getBoundingClientRect();
      return {
        x: clientX - box.left - container.clientLeft,
        y: clientY - box.top - container.clientTop,
      };
    };

    // Keep fallen words cleanly above fixed mobile action bar (< 768px)
    const getFloorY = () => {
      const h = container.clientHeight;
      const bottomInset = typeof window !== 'undefined' && window.innerWidth < 768 ? 64 : 6;
      return Math.max(40, h - bottomInset);
    };

    const placeWalls = () => {
      if (!engine || !matterLib) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      const floorY = getFloorY();
      const [floor, left, right, ceiling] = walls;
      matterLib.Body.setPosition(floor, { x: width / 2, y: floorY + WALL / 2 });
      matterLib.Body.setPosition(left, { x: -WALL / 2, y: height / 2 });
      matterLib.Body.setPosition(right, { x: width + WALL / 2, y: height / 2 });
      matterLib.Body.setPosition(ceiling, { x: width / 2, y: -WALL / 2 });
      pieces.forEach((piece) => matterLib?.Sleeping.set(piece.body, false));
    };

    // Generous hit-test so small words ("·", "©", "are") & touch fingers grab reliably every time
    const findHitPiece = (
      point: { x: number; y: number },
      isTouch: boolean,
    ): Piece | null => {
      if (!matterLib) return null;
      const releasedPieces = pieces.filter((piece) => piece.released);
      if (!releasedPieces.length) return null;

      // 1. Exact Matter.js rotated polygon check first
      const exactHit = matterLib.Query.point(
        releasedPieces.map((p) => p.body),
        point,
      )[0];
      if (exactHit) {
        return releasedPieces.find((p) => p.body === exactHit) ?? null;
      }

      // 2. Forgiving padded closest-center fallback (great for touch & fast moving words)
      const pad = isTouch ? 24 : 14;
      let best: Piece | null = null;
      let bestScore = Infinity;

      for (const piece of releasedPieces) {
        const dx = Math.abs(point.x - piece.body.position.x);
        const dy = Math.abs(point.y - piece.body.position.y);
        const maxHalf = Math.max(piece.w, piece.h) * 0.5 + pad;
        const rx = piece.w * 0.5 + pad;
        const ry = piece.h * 0.5 + pad;
        if (dx <= Math.max(rx, maxHalf * 0.9) && dy <= Math.max(ry, 18 + pad)) {
          const dist = Math.hypot(dx, dy);
          if (dist < bestScore) {
            bestScore = dist;
            best = piece;
          }
        }
      }
      return best;
    };

    const draw = (alpha: number) => {
      for (const piece of pieces) {
        const { body } = piece;
        const x = piece.px + (body.position.x - piece.px) * alpha;
        const y = piece.py + (body.position.y - piece.py) * alpha;
        const angle = piece.pa + (body.angle - piece.pa) * alpha;
        if (
          Math.abs(x - piece.dx) < 0.01 &&
          Math.abs(y - piece.dy) < 0.01 &&
          Math.abs(angle - piece.da) < 0.0001
        ) {
          continue;
        }
        piece.dx = x;
        piece.dy = y;
        piece.da = angle;
        piece.element.style.transform = `translate3d(${(x - piece.w / 2).toFixed(2)}px, ${(y - piece.h / 2).toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad)`;
      }
    };

    const release = (piece: Piece) => {
      if (!matterLib) return;
      const s = settingsRef.current;
      piece.released = true;
      matterLib.Body.setStatic(piece.body, false);
      matterLib.Sleeping.set(piece.body, false);
      const kick = clamp(s.scatter, 0, 1) * (piece.knocked ? 0.4 : 1);
      matterLib.Body.setVelocity(piece.body, {
        x: (Math.random() - 0.5) * 5.5 * kick,
        y: -Math.random() * 2.2 * kick,
      });
      matterLib.Body.setAngularVelocity(piece.body, (Math.random() - 0.5) * 0.1 * kick);
    };

    const reset = () => {
      window.cancelAnimationFrame(raf);
      raf = 0;
      if (engine && matterLib) {
        matterLib.Composite.clear(engine.world, false);
        matterLib.Engine.clear(engine);
      }
      engine = null;
      for (const piece of pieces) {
        if (typeof piece.element.getAnimations === 'function') {
          piece.element.getAnimations().forEach((animation) => animation.cancel());
        }
        piece.element.style.position = '';
        piece.element.style.left = '';
        piece.element.style.top = '';
        piece.element.style.width = '';
        piece.element.style.height = '';
        piece.element.style.margin = '';
        piece.element.style.transform = '';
        piece.element.style.zIndex = '';
        piece.element.style.cursor = '';
        piece.element.style.touchAction = '';
        piece.element.style.willChange = '';
        piece.element.style.userSelect = '';
      }
      pieces = [];
      walls = [];
      drag = null;
      container.style.minHeight = '';
      container.style.userSelect = '';
      phase = 'idle';
      delete container.dataset.phase;
      delete container.dataset.dragging;
    };

    const restore = () => {
      if (phase !== 'falling') return;
      phase = 'restoring';
      container.dataset.phase = 'restoring';
      if (drag && engine && matterLib) {
        matterLib.Composite.remove(engine.world, drag.constraint);
        drag = null;
      }
      delete container.dataset.dragging;
      window.cancelAnimationFrame(raf);
      raf = 0;

      const easing = springEase();
      const sorted = [...pieces].sort((a, b) => a.body.position.y - b.body.position.y);
      const animations = sorted.map((piece, index) => {
        const angle = Math.atan2(Math.sin(piece.body.angle), Math.cos(piece.body.angle));
        const from = `translate3d(${(piece.body.position.x - piece.w / 2).toFixed(2)}px, ${(piece.body.position.y - piece.h / 2).toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad)`;
        const to = `translate3d(${piece.x0}px, ${piece.y0}px, 0) rotate(0rad)`;
        piece.element.style.transform = to;
        if (typeof piece.element.animate !== 'function') return null;
        return piece.element.animate([{ transform: from }, { transform: to }], {
          duration: 780,
          delay: Math.min(index * 16, 360),
          easing,
          fill: 'backwards',
        });
      });

      const pending = animations
        .filter((anim): anim is Animation => anim !== null)
        .map((animation) => animation.finished.catch(() => null));

      Promise.all(pending).then(() => {
        if (disposed || phase !== 'restoring') return;
        reset();
      });
    };

    const frame = (now: number) => {
      raf = 0;
      if (!engine || !matterLib) return;
      if (!visible && !drag) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      clock += dt;
      const s = settingsRef.current;
      engine.gravity.y = clamp(s.gravity, -3, 4) * 1.4;
      const bounce = clamp(s.bounciness, 0, 1);
      if (bounce !== lastBounciness) {
        lastBounciness = bounce;
        pieces.forEach((piece) => {
          piece.body.restitution = bounce;
        });
      }
      for (const piece of pieces) {
        if (!piece.released && (clock >= piece.at || piece.knocked)) release(piece);
      }
      accumulator += dt * 1000;
      while (accumulator >= STEP) {
        for (const piece of pieces) {
          piece.px = piece.body.position.x;
          piece.py = piece.body.position.y;
          piece.pa = piece.body.angle;
        }
        matterLib.Engine.update(engine, STEP);
        accumulator -= STEP;
      }
      draw(accumulator / STEP);

      const allReleased = pieces.every((piece) => piece.released);
      const settled = pieces.every(
        (piece) => piece.released && (piece.body.isSleeping || piece.body.speed < 0.09),
      );
      if (s.restoreDelay > 0 && allReleased && !drag && (settled || clock > s.restoreDelay + 1.5)) {
        quietSince ??= now;
        if (now - quietSince >= s.restoreDelay * 1000) {
          restore();
          return;
        }
      } else {
        quietSince = null;
      }
      raf = window.requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && engine) {
        last = 0;
        raf = window.requestAnimationFrame(frame);
      }
    };

    const startPhysics = (Matter: MatterNamespace) => {
      if (disposed || phase !== 'idle' || isMotionReduced()) return;
      const elements = [...container.querySelectorAll<HTMLElement>('[data-fall-piece]')];
      if (!elements.length) return;
      matterLib = Matter;
      const s = settingsRef.current;

      // Pure read pass first so shifting elements to absolute never alters sibling coords
      const box = container.getBoundingClientRect();
      if (box.width < 20 || box.height < 20) return;
      const footerHeight = container.offsetHeight;
      const originX = box.left + container.clientLeft;
      const originY = box.top + container.clientTop;
      const rects = elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          x: rect.left - originX,
          y: rect.top - originY,
          w: Math.max(4, rect.width),
          h: Math.max(4, rect.height),
        };
      });

      container.style.minHeight = `${footerHeight}px`;
      container.style.userSelect = 'none';

      const world = Matter.Engine.create({
        enableSleeping: true,
        positionIterations: 10,
        velocityIterations: 8,
      });
      world.gravity.y = clamp(s.gravity, -3, 4) * 1.4;
      walls = [
        Matter.Bodies.rectangle(0, 0, 10000, WALL, { isStatic: true, friction: 0.8 }),
        Matter.Bodies.rectangle(0, 0, WALL, 10000, { isStatic: true, friction: 0.3 }),
        Matter.Bodies.rectangle(0, 0, WALL, 10000, { isStatic: true, friction: 0.3 }),
        Matter.Bodies.rectangle(0, 0, 10000, WALL, { isStatic: true, friction: 0.3 }),
      ];

      const count = rects.length;
      const center = rects.reduce((sum, rect) => sum + rect.x + rect.w / 2, 0) / count;
      const span = Math.max(
        1,
        ...rects.map((rect) => Math.abs(rect.x + rect.w / 2 - center)),
      );
      const shuffled = rects.map((_, index) => index).sort(() => Math.random() - 0.5);

      pieces = elements.map((element, index) => {
        const rect = rects[index];
        const radius = Math.max(0, Math.min(4, rect.w / 2 - 1, rect.h / 2 - 1));
        const body = Matter.Bodies.rectangle(
          rect.x + rect.w / 2,
          rect.y + rect.h / 2,
          Math.max(2, rect.w - 1),
          Math.max(2, rect.h - 1),
          {
            chamfer: radius > 0.5 ? { radius } : undefined,
            restitution: clamp(s.bounciness, 0, 1),
            friction: 0.38,
            frictionStatic: 0.75,
            frictionAir: 0.01,
            density: 0.0015,
            slop: 0.02,
          },
        );
        Matter.Body.setStatic(body, true);

        const rank =
          s.order === 'random'
            ? shuffled.indexOf(index)
            : s.order === 'center'
              ? (Math.abs(rect.x + rect.w / 2 - center) / span) * (count - 1)
              : index;

        element.style.position = 'absolute';
        element.style.left = '0';
        element.style.top = '0';
        element.style.width = `${rect.w}px`;
        element.style.height = `${rect.h}px`;
        element.style.margin = '0';
        element.style.zIndex = '20';
        element.style.cursor = s.draggable ? 'grab' : '';
        element.style.touchAction = s.draggable ? 'none' : '';
        element.style.userSelect = 'none';
        element.style.willChange = 'transform';
        element.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0)`;

        return {
          element,
          body,
          w: rect.w,
          h: rect.h,
          x0: rect.x,
          y0: rect.y,
          px: body.position.x,
          py: body.position.y,
          pa: 0,
          dx: body.position.x,
          dy: body.position.y,
          da: 0,
          at: s.order === 'together' ? 0 : rank * Math.max(0, s.stagger),
          released: false,
        };
      });

      Matter.Composite.add(world.world, [...walls, ...pieces.map((piece) => piece.body)]);
      const byBody = new Map(pieces.map((piece) => [piece.body, piece]));

      Matter.Events.on(world, 'collisionStart', (event) => {
        const down = Math.sign(world.gravity.y) || 1;
        for (const pair of event.pairs) {
          const a = byBody.get(pair.bodyA);
          const b = byBody.get(pair.bodyB);
          if (!a || !b || a.released === b.released) continue;
          const [moving, still] = a.released ? [a, b] : [b, a];
          if ((still.body.position.y - moving.body.position.y) * down > still.h * 0.25) {
            still.knocked = true;
          }
        }
      });

      engine = world;
      placeWalls();
      phase = 'falling';
      container.dataset.phase = 'falling';
      needsExitBeforeRetrigger = true;
      clock = 0;
      accumulator = 0;
      quietSince = null;
      lastBounciness = clamp(s.bounciness, 0, 1);
      wake();
    };

    const fall = () => {
      if (disposed || phase !== 'idle' || isMotionReduced()) return;
      if (matterLib) {
        startPhysics(matterLib);
        return;
      }
      preloadMatter((lib) => {
        if (phase === 'idle') startPhysics(lib);
      });
    };

    // Only trigger when user touches or hovers "Hero visuals are architectural concepts."
    const onTriggerEnter = () => {
      if (phase === 'idle' && !needsExitBeforeRetrigger) {
        fall();
      }
    };

    const onTriggerLeave = () => {
      if (phase === 'idle') {
        needsExitBeforeRetrigger = false;
      }
    };

    const onTriggerDown = () => {
      if (phase === 'idle') {
        needsExitBeforeRetrigger = false;
        fall();
      }
    };

    // Prevent native browser link drag ghost from stealing pointer dragging
    const onDragStart = (event: DragEvent) => {
      event.preventDefault();
    };

    // Prevent mobile Safari/Chrome scroll hijacking while touching a fallen word
    const onTouchStart = (event: TouchEvent) => {
      if (phase !== 'falling' || !settingsRef.current.draggable) return;
      const touch = event.touches[0];
      if (!touch) return;
      const hit = findHitPiece(local(touch.clientX, touch.clientY), true);
      if (hit) {
        event.preventDefault();
      }
    };

    const onDown = (event: PointerEvent) => {
      const s = settingsRef.current;
      if (
        !engine ||
        !matterLib ||
        phase !== 'falling' ||
        !s.draggable ||
        (event.pointerType === 'mouse' && event.button !== 0)
      ) {
        return;
      }

      const point = local(event.clientX, event.clientY);
      const hitPiece = findHitPiece(point, event.pointerType !== 'mouse');
      if (!hitPiece) return;

      event.preventDefault();
      try {
        container.setPointerCapture?.(event.pointerId);
      } catch {
        // Window-level listeners still track the drag seamlessly if capture fails
      }

      const hit = hitPiece.body;
      matterLib.Sleeping.set(hit, false);
      hitPiece.element.style.cursor = 'grabbing';

      const constraint = matterLib.Constraint.create({
        pointA: point,
        bodyB: hit,
        pointB: {
          x: clamp(point.x - hit.position.x, -hitPiece.w * 0.45, hitPiece.w * 0.45),
          y: clamp(point.y - hit.position.y, -hitPiece.h * 0.45, hitPiece.h * 0.45),
        },
        stiffness: clamp(s.mouseConstraintStiffness, 0.05, 1),
        damping: 0.12,
        length: 0,
      });
      matterLib.Composite.add(engine.world, constraint);
      drag = { constraint, body: hit, id: event.pointerId };

      pointer.x = point.x;
      pointer.y = point.y;
      pointer.vx = 0;
      pointer.vy = 0;
      pointer.time = performance.now();

      quietSince = null;
      container.dataset.dragging = '';
      wake();
    };

    const onMove = (event: PointerEvent) => {
      const point = local(event.clientX, event.clientY);
      const now = performance.now();
      const dt = Math.max(1, now - pointer.time);
      if (pointer.time && dt < 140) {
        const blend = Math.min(1, dt / 36);
        pointer.vx += ((point.x - pointer.x) / dt - pointer.vx) * blend;
        pointer.vy += ((point.y - pointer.y) / dt - pointer.vy) * blend;
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.time = now;

      if (phase !== 'falling' || !matterLib) return;

      // Active grab — always update target smoothly even if cursor leaves footer box
      if (drag && event.pointerId === drag.id) {
        const w = container.clientWidth;
        const floorY = getFloorY();
        drag.constraint.pointA = {
          x: clamp(point.x, 8, Math.max(8, w - 8)),
          y: clamp(point.y, 8, Math.max(8, floorY - 4)),
        };
        matterLib.Sleeping.set(drag.body, false);
        quietSince = null;
        wake();
        return;
      }

      // Sweep / brush push only when pointer is inside the footer area
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (point.x < -10 || point.x > w + 10 || point.y < -10 || point.y > h + 10) return;

      const s = settingsRef.current;
      const push = clamp(s.cursorPush, 0, 2);
      const speed = Math.hypot(pointer.vx, pointer.vy);
      if (!push || speed < 0.32) return;

      let touched = false;
      for (const piece of pieces) {
        if (!piece.released) continue;
        const { body } = piece;
        const reach = Math.max(piece.w, piece.h) / 2 + 20;
        const distance = Math.hypot(body.position.x - point.x, body.position.y - point.y);
        if (distance > reach) continue;
        if (now - (piece.pushed || 0) < 55) continue;
        piece.pushed = now;
        const falloff = 1 - (distance / reach) ** 2;
        const kick = Math.min(20, speed * push * falloff * 16);
        matterLib.Sleeping.set(body, false);
        matterLib.Body.setVelocity(body, {
          x: body.velocity.x + (pointer.vx / speed) * kick,
          y: body.velocity.y + (pointer.vy / speed) * kick - kick * 0.65,
        });
        matterLib.Body.setAngularVelocity(
          body,
          body.angularVelocity + (Math.random() - 0.5) * 0.06 * push,
        );
        touched = true;
      }
      if (touched) {
        quietSince = null;
        wake();
      }
    };

    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const releasedBody = drag.body;
      if (engine && matterLib) {
        matterLib.Composite.remove(engine.world, drag.constraint);
        // Apply natural throw momentum on release so flicking words feels crisp & playful
        const vx = clamp(pointer.vx * 14, -22, 22);
        const vy = clamp(pointer.vy * 14, -22, 22);
        if (Math.hypot(vx, vy) > 2) {
          matterLib.Sleeping.set(releasedBody, false);
          matterLib.Body.setVelocity(releasedBody, { x: vx, y: vy });
          matterLib.Body.setAngularVelocity(
            releasedBody,
            clamp((Math.random() - 0.5) * 0.14 + vx * 0.008, -0.22, 0.22),
          );
        }
      }
      const draggedPiece = pieces.find((p) => p.body === releasedBody);
      if (draggedPiece && settingsRef.current.draggable) {
        draggedPiece.element.style.cursor = 'grab';
      }
      drag = null;
      quietSince = null;
      delete container.dataset.dragging;
      try {
        if (container.hasPointerCapture?.(event.pointerId)) {
          container.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore if capture was already released
      }
      wake();
    };

    // Preload matter-js quietly when footer enters viewport (no auto-fall!)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              visible = entry.isIntersecting;
              if (visible) {
                preloadMatter();
                if (phase === 'falling') wake();
              } else if (phase === 'idle') {
                needsExitBeforeRetrigger = false;
              }
            },
            { threshold: [0, 0.05] },
          );
    observer?.observe(container);

    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            if (phase === 'falling') placeWalls();
          });
    resizeObserver?.observe(container);

    triggerEl?.addEventListener('pointerenter', onTriggerEnter);
    triggerEl?.addEventListener('pointerleave', onTriggerLeave);
    triggerEl?.addEventListener('pointerdown', onTriggerDown);
    container.addEventListener('dragstart', onDragStart);
    container.addEventListener('touchstart', onTouchStart, { passive: false });
    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      disposed = true;
      observer?.disconnect();
      resizeObserver?.disconnect();
      triggerEl?.removeEventListener('pointerenter', onTriggerEnter);
      triggerEl?.removeEventListener('pointerleave', onTriggerLeave);
      triggerEl?.removeEventListener('pointerdown', onTriggerDown);
      container.removeEventListener('dragstart', onDragStart);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      reset();
    };
  }, [containerRef]);
}
