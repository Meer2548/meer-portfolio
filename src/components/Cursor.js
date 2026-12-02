import React, { useEffect, useRef, useState } from "react";
import "./Cursor.css";

const RED = [226, 49, 37]; // cursor colour on normal backgrounds
const CREAM = [244, 242, 234]; // cursor colour when it touches red
const R = 7; // dot radius in px (must match half of .cursor-dot width in the CSS)
const TRAIL_MS = 320; // how long the shooting-star tail lasts
const GLOW_R = R * 2.4; // radius of the faint glow around the dot
const GLOW_INNER = (R * 0.6) / GLOW_R; // where the glow starts fading
const MAX_STAMPS = 140; // hard cap on circles drawn per frame
const IDLE_MS = TRAIL_MS + 100; // loop sleeps this long after the mouse stops

/* Parse "rgb(r, g, b)" / "rgba(r, g, b, a)" */
function parseColor(str) {
  const m = str && str.match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  const [r, g, b, a = 1] = m.map(Number);
  return { r, g, b, a };
}

/* "Red-ish" covers #e23125, the dark-theme #a9221a and the lighter #ff7165 */
function isRedish(c) {
  return !!c && c.a > 0.5 && c.r > 140 && c.g < c.r * 0.5 && c.b < c.r * 0.5;
}

/* Is the cursor currently touching something red?
   1) red text (a leaf element whose text colour is red)
   2) the first visible background found while walking up the tree is red */
function isOverRed(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!el) return false;

  if (el.children.length === 0 && el.textContent.trim()) {
    if (isRedish(parseColor(getComputedStyle(el).color))) return true;
  }

  let node = el;
  while (node && node !== document.documentElement) {
    const bg = parseColor(getComputedStyle(node).backgroundColor);
    if (bg && bg.a > 0.5) return isRedish(bg);
    node = node.parentElement;
  }
  return false;
}

/* A soft round sprite, drawn ONCE and then reused for every stamp.
   (Creating a gradient per stamp every frame was the main cost.) */
function radialSprite(color, size, stops) {
  const cv = document.createElement("canvas");
  cv.width = size;
  cv.height = size;

  const g = cv.getContext("2d");
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);

  stops.forEach(([offset, alpha]) => {
    grad.addColorStop(offset, `rgba(${color[0]},${color[1]},${color[2]},${alpha})`);
  });

  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return cv;
}

function buildSprites(dpr) {
  const make = (color) => ({
    stamp: radialSprite(color, Math.max(8, Math.round(R * 2 * dpr)), [
      [0, 1],
      [0.55, 0.8],
      [1, 0],
    ]),
    glow: radialSprite(color, Math.max(8, Math.round(GLOW_R * 2 * dpr)), [
      [0, 1],
      [GLOW_INNER, 1],
      [1, 0],
    ]),
  });

  return { red: make(RED), cream: make(CREAM) };
}

function Cursor() {
  const dotRef = useRef(null);
  const innerRef = useRef(null);
  const canvasRef = useRef(null);

  /* Only mouse / trackpad devices get the custom cursor (not touch screens) */
  const [enabled] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  );

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const inner = innerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.documentElement.classList.add("has-custom-cursor");

    /* ---------- canvas size + sprites ---------- */
    let w = window.innerWidth;
    let h = window.innerHeight;
    let sprites = null;
    let dirty = null; // the only area we need to clear next frame

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sprites = buildSprites(dpr);
      dirty = null;
    }
    resize();

    /* ---------- state ---------- */
    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    const pts = []; // trail history
    let seen = false;
    let light = false;
    let lastCheck = 0;
    let last = performance.now();
    let activeUntil = 0;
    let lastX = NaN;
    let lastY = NaN;
    let raf = 0;

    /* ---------- colour check ---------- */
    function checkColor(now) {
      if (!seen) return;
      lastCheck = now;

      const over = isOverRed(mouse.x, mouse.y);
      if (over !== light) {
        light = over;
        dot.classList.toggle("is-light", over);
      }
    }

    /* ---------- loop control (sleeps when idle) ---------- */
    function wake() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    /* ---------- events ---------- */
    function onMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!seen) {
        seen = true;
        pos.x = mouse.x;
        pos.y = mouse.y;
      }

      dot.classList.add("is-visible");
      activeUntil = performance.now() + IDLE_MS;
      wake();
    }

    function onScroll() {
      if (!seen) return;
      activeUntil = Math.max(activeUntil, performance.now() + 160);
      wake();
    }

    function onDown() {
      dot.classList.remove("is-bounce");
      dot.classList.add("is-down"); // squash like a ball being pressed
    }

    function onUp() {
      dot.classList.remove("is-down");
      dot.classList.remove("is-bounce");
      void dot.offsetWidth; // restart the animation
      dot.classList.add("is-bounce"); // hop up and down like a ball
    }

    function onBlur() {
      dot.classList.remove("is-down");
    }

    function onBounceEnd() {
      dot.classList.remove("is-bounce");
    }

    function onLeave() {
      dot.classList.remove("is-visible");
    }

    function onEnter() {
      if (seen) dot.classList.add("is-visible");
    }

    /* ---------- shooting-star tail ----------
       Many soft, overlapping circles stamped along the path. Near the dot
       they are as big as the dot (so the tail is attached), and they shrink
       and fade toward the end. Each one is a cheap drawImage of a sprite. */
    function stamp(sprite, x, y, life) {
      const radius = Math.max(0.5, R * Math.pow(life, 0.75));
      ctx.globalAlpha = 0.24 * Math.pow(life, 0.8);
      ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    }

    function clearDirty() {
      if (dirty) {
        ctx.clearRect(dirty.x, dirty.y, dirty.w, dirty.h);
        dirty = null;
      }
    }

    function drawTrail(now) {
      clearDirty();

      while (pts.length && now - pts[0].t > TRAIL_MS) pts.shift();
      if (pts.length < 2) return;

      const head = pts[pts.length - 1];
      const tail = pts[0];
      const dist = Math.hypot(head.x - tail.x, head.y - tail.y);
      if (dist < 3) return; // standing still: no tail

      const set = light ? sprites.cream : sprites.red;

      /* total path length -> pick a spacing that never exceeds MAX_STAMPS */
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        total += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      }
      const spacing = Math.max(1.5, R * 0.3, total / MAX_STAMPS);

      let minX = head.x;
      let maxX = head.x;
      let minY = head.y;
      let maxY = head.y;

      /* tail, from the oldest point toward the dot */
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];

        if (a.x < minX) minX = a.x;
        if (a.x > maxX) maxX = a.x;
        if (a.y < minY) minY = a.y;
        if (a.y > maxY) maxY = a.y;

        const segLen = Math.hypot(b.x - a.x, b.y - a.y);
        if (segLen < 0.3) continue;

        const steps = Math.max(1, Math.ceil(segLen / spacing));

        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t;
          const time = a.t + (b.t - a.t) * t;
          const life = Math.max(0, 1 - (now - time) / TRAIL_MS);
          if (life > 0) stamp(set.stamp, x, y, life);
        }
      }

      /* final stamp right under the dot */
      stamp(set.stamp, head.x, head.y, 1);

      /* faint glow around the dot while it moves */
      const glowAmount = Math.min(1, dist / 40);
      ctx.globalAlpha = 0.28 * glowAmount;
      ctx.drawImage(set.glow, head.x - GLOW_R, head.y - GLOW_R, GLOW_R * 2, GLOW_R * 2);

      ctx.globalAlpha = 1;

      /* remember the touched area so next frame clears only that */
      const pad = GLOW_R + 2;
      dirty = {
        x: minX - pad,
        y: minY - pad,
        w: maxX - minX + pad * 2,
        h: maxY - minY + pad * 2,
      };
    }

    /* ---------- main loop ---------- */
    function loop(now) {
      raf = 0;

      const dt = Math.min(now - last, 50);
      last = now;

      /* smooth follow (frame-rate independent) */
      const k = reduce ? 1 : 1 - Math.pow(1 - 0.4, dt / 16.667);
      pos.x += (mouse.x - pos.x) * k;
      pos.y += (mouse.y - pos.y) * k;

      const settled =
        Math.abs(mouse.x - pos.x) < 0.05 && Math.abs(mouse.y - pos.y) < 0.05;

      if (settled) {
        pos.x = mouse.x;
        pos.y = mouse.y;
      }

      if (pos.x !== lastX || pos.y !== lastY) {
        lastX = pos.x;
        lastY = pos.y;
        dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }

      /* colour check (throttled, only while active) */
      if (seen && now - lastCheck > 70) checkColor(now);

      if (!reduce && seen) {
        pts.push({ x: pos.x, y: pos.y, t: now });
        drawTrail(now);
      }

      if (!settled || now < activeUntil) {
        raf = requestAnimationFrame(loop);
      } else {
        /* fully idle: clear and go to sleep until the next move */
        clearDirty();
        pts.length = 0;
      }
    }

    /* While idle the loop is asleep, so this slow check keeps the
       colour right if the page changes under a still mouse. */
    const idleCheck = setInterval(() => {
      if (seen && !raf) checkColor(performance.now());
    }, 300);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("blur", onBlur);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);
    inner.addEventListener("animationend", onBounceEnd);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      clearInterval(idleCheck);

      document.documentElement.classList.remove("has-custom-cursor");

      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll, true);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      inner.removeEventListener("animationend", onBounceEnd);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas ref={canvasRef} className="cursor-trail" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true">
        <div ref={innerRef} className="cursor-dot-inner" />
      </div>
    </>
  );
}

export default Cursor;