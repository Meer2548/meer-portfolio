import React, { useEffect, useRef, useState } from 'react';
import './Contact.css';

const FORMSPREE_ID = 'meaandpo';
const CONTACT_EMAIL = 'muhammedmeer298@gmail.com';

const SOCIAL_LINKS = [
  { label: 'GitHub', icon: 'bi-github', url: '#' },
  { label: 'LinkedIn', icon: 'bi-linkedin', url: '#' },
  {
    label: 'Instagram',
    icon: 'bi-instagram',
    url: 'https://www.instagram.com/meer2548/',
  },
];

/* -------------------------------------------------------
   SEEDED RANDOM GENERATOR
------------------------------------------------------- */
function mulberry32(seed) {
  let a = seed;

  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;

    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* -------------------------------------------------------
   SMOOTH SPRING CARET
------------------------------------------------------- */
function SmoothCaretField({ multiline = false, ...props }) {
  const wrapRef = useRef(null);
  const fieldRef = useRef(null);
  const measureRef = useRef(null);
  const caretRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const field = fieldRef.current;
    const measure = measureRef.current;
    const caret = caretRef.current;

    if (!wrap || !field || !measure || !caret) return;

    const SPRING = {
      stiffness: 500,
      damping: 30,
      mass: 0.5,
    };

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let targetX = 0;
    let targetY = 0;
    let caretShown = false;
    let rafId = null;
    let lastTime = 0;
    let queuedFrame = 0;

    function render() {
      caret.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      const h = dt / steps;

      for (let i = 0; i < steps; i++) {
        const forceX =
          -SPRING.stiffness * (x - targetX) -
          SPRING.damping * vx;

        vx += (forceX / SPRING.mass) * h;
        x += vx * h;

        const forceY =
          -SPRING.stiffness * (y - targetY) -
          SPRING.damping * vy;

        vy += (forceY / SPRING.mass) * h;
        y += vy * h;
      }

      const settled =
        Math.abs(x - targetX) < 0.01 &&
        Math.abs(y - targetY) < 0.01 &&
        Math.abs(vx) < 0.01 &&
        Math.abs(vy) < 0.01;

      if (settled) {
        x = targetX;
        y = targetY;
        vx = 0;
        vy = 0;
        rafId = null;
        render();
        return;
      }

      render();
      rafId = requestAnimationFrame(tick);
    }

    function moveTo(newX, newY, snap) {
      targetX = newX;
      targetY = newY;

      if (snap || prefersReducedMotion) {
        x = targetX;
        y = targetY;
        vx = 0;
        vy = 0;
        render();
        return;
      }

      if (rafId === null) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function hideCaret() {
      caret.style.opacity = '0';
      caretShown = false;
    }

    function syncMeasureStyles(styles) {
      measure.style.fontFamily = styles.fontFamily;
      measure.style.fontSize = styles.fontSize;
      measure.style.fontWeight = styles.fontWeight;
      measure.style.fontStyle = styles.fontStyle;
      measure.style.letterSpacing = styles.letterSpacing;
      measure.style.fontFeatureSettings = styles.fontFeatureSettings;
      measure.style.fontVariationSettings = styles.fontVariationSettings;

      if (multiline) {
        measure.style.boxSizing = 'border-box';
        measure.style.width = field.clientWidth + 'px';
        measure.style.height = '0';
        measure.style.overflow = 'hidden';
        measure.style.paddingTop = styles.paddingTop;
        measure.style.paddingRight = styles.paddingRight;
        measure.style.paddingBottom = styles.paddingBottom;
        measure.style.paddingLeft = styles.paddingLeft;
        measure.style.lineHeight = styles.lineHeight;
        measure.style.wordSpacing = styles.wordSpacing;
        measure.style.textIndent = styles.textIndent;
        measure.style.tabSize = styles.tabSize;
        measure.style.wordBreak = styles.wordBreak;
        measure.style.whiteSpace = 'pre-wrap';
        measure.style.overflowWrap = 'break-word';
      }
    }

    function update() {
      if (document.activeElement !== field) return;

      const start = field.selectionStart;
      const end = field.selectionEnd;

      if (start === null || end === null) {
        hideCaret();
        return;
      }

      const hasSelection = start !== end;

      const caretIndex = hasSelection
        ? field.selectionDirection === 'backward'
          ? start
          : end
        : start;

      const styles = window.getComputedStyle(field);

      const paddingLeft = parseFloat(styles.paddingLeft) || 0;
      const paddingRight = parseFloat(styles.paddingRight) || 0;
      const borderLeft = parseFloat(styles.borderLeftWidth) || 0;
      const borderTop = parseFloat(styles.borderTopWidth) || 0;
      const fontSize = parseFloat(styles.fontSize) || 12;
      const caretHeight = Math.round(fontSize * 1.3);

      caret.style.height = caretHeight + 'px';

      syncMeasureStyles(styles);

      let newX;
      let newY;
      let isVisible;

      if (!multiline) {
        measure.textContent = field.value.slice(0, caretIndex);

        const textWidth = measure.getBoundingClientRect().width;
        const absoluteX = textWidth + paddingLeft;

        const maxScroll = Math.max(
          0,
          field.scrollWidth - field.clientWidth
        );

        const visibleRight =
          field.scrollLeft + field.clientWidth - paddingRight;

        const visibleLeft = field.scrollLeft + paddingLeft;

        if (absoluteX > visibleRight) {
          field.scrollLeft = Math.min(
            absoluteX - field.clientWidth + paddingRight,
            maxScroll
          );
        } else if (absoluteX < visibleLeft) {
          field.scrollLeft = Math.max(
            0,
            absoluteX - paddingLeft
          );
        }

        const caretPosition = absoluteX - field.scrollLeft;
        const minX = paddingLeft - 1;
        const maxX = field.clientWidth - paddingRight;

        isVisible =
          caretPosition >= minX &&
          caretPosition <= maxX + 1;

        newX =
          borderLeft + Math.min(caretPosition, maxX) - 1;

        newY =
          borderTop + (field.clientHeight - caretHeight) / 2;
      } else {
        let lineHeight = parseFloat(styles.lineHeight);

        if (!lineHeight) {
          lineHeight = fontSize * 1.5;
        }

        measure.textContent = field.value.slice(0, caretIndex);

        const marker = document.createElement('span');

        marker.style.cssText =
          'display:inline-block;width:0;height:' +
          lineHeight +
          'px;vertical-align:top;';

        measure.appendChild(marker);

        const markerLeft = marker.offsetLeft;
        const lineTop = marker.offsetTop - field.scrollTop;

        isVisible =
          lineTop >= 0 &&
          lineTop + lineHeight <= field.clientHeight + 1;

        const maxX = field.clientWidth - paddingRight;

        newX =
          borderLeft + Math.min(markerLeft, maxX) - 1;

        newY =
          borderTop + lineTop + (lineHeight - caretHeight) / 2;
      }

      if (!isVisible || hasSelection) {
        moveTo(newX, newY, true);
        hideCaret();
        return;
      }

      moveTo(newX, newY, !caretShown);

      caret.style.opacity = '1';
      caretShown = true;
    }

    /* One update per frame, no matter how many events fire
       (input + keydown + keyup used to run 3 measurements). */
    function updateNextFrame() {
      if (queuedFrame) return;

      queuedFrame = requestAnimationFrame(() => {
        queuedFrame = 0;
        update();
      });
    }

    function onSelectionChange() {
      if (document.activeElement === field) {
        updateNextFrame();
      }
    }

    field.addEventListener('input', updateNextFrame);
    field.addEventListener('keydown', updateNextFrame);
    field.addEventListener('keyup', updateNextFrame);
    field.addEventListener('mousedown', updateNextFrame);
    field.addEventListener('mouseup', updateNextFrame);
    field.addEventListener('click', updateNextFrame);
    field.addEventListener('select', updateNextFrame);
    field.addEventListener('scroll', update);
    field.addEventListener('focus', updateNextFrame);
    field.addEventListener('blur', hideCaret);

    document.addEventListener('selectionchange', onSelectionChange);
    window.addEventListener('resize', update);

    let resizeObserver;

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(update);
      resizeObserver.observe(wrap);
      resizeObserver.observe(field);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(update);
    }

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      if (queuedFrame) {
        cancelAnimationFrame(queuedFrame);
      }

      field.removeEventListener('input', updateNextFrame);
      field.removeEventListener('keydown', updateNextFrame);
      field.removeEventListener('keyup', updateNextFrame);
      field.removeEventListener('mousedown', updateNextFrame);
      field.removeEventListener('mouseup', updateNextFrame);
      field.removeEventListener('click', updateNextFrame);
      field.removeEventListener('select', updateNextFrame);
      field.removeEventListener('scroll', update);
      field.removeEventListener('focus', updateNextFrame);
      field.removeEventListener('blur', hideCaret);

      document.removeEventListener(
        'selectionchange',
        onSelectionChange
      );

      window.removeEventListener('resize', update);

      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [multiline]);

  const Field = multiline ? 'textarea' : 'input';
  const Measure = multiline ? 'div' : 'span';

  return (
    <div className="smooth-field" ref={wrapRef}>
      <Field
        ref={fieldRef}
        className="form-control"
        {...props}
      />

      <Measure
        className="smooth-measure"
        ref={measureRef}
        aria-hidden="true"
      />

      <span
        className="smooth-caret"
        ref={caretRef}
        aria-hidden="true"
      />
    </div>
  );
}

/* -------------------------------------------------------
   CONTACT PAGE
------------------------------------------------------- */
function Contact() {
  const pageRef = useRef(null);
  const zoneRef = useRef(null);
  const heroRef = useRef(null);
  const heroInnerRef = useRef(null);
  const shardLayerRef = useRef(null);

  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('');
  const [sending, setSending] = useState(false);

  const showStatus = (message, type) => {
    setStatus(message);
    setStatusType(type);
  };

  /* -------------------------------------------------------
     SCROLL REVEAL — CONTENT BELOW HERO
  ------------------------------------------------------- */
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const elements = Array.from(
      page.querySelectorAll('.reveal')
    ).filter(
      (element) => !element.closest('.contact-hero')
    );

    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => {
        element.classList.add('visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  /* -------------------------------------------------------
     HERO TEXT REVEAL
     Waits for the fonts (2s safety timeout) so the text never
     animates in with a fallback font and then jumps.
  ------------------------------------------------------- */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const items = hero.querySelectorAll(
      ':scope > .hero-inner .reveal'
    );

    let cancelled = false;
    let raf = 0;

    const show = () => {
      if (cancelled) return;

      raf = requestAnimationFrame(() => {
        items.forEach((item) => {
          item.classList.add('visible');
        });
      });
    };

    const fontsReady =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    const timeout = new Promise((resolve) => setTimeout(resolve, 2000));

    Promise.race([fontsReady, timeout]).then(show);

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* -------------------------------------------------------
     GLASS SHATTER
     - scroll progress is eased every frame (buttery)
     - DOM is only touched when something changed
     - contact section fades in via the --reveal variable
  ------------------------------------------------------- */
  useEffect(() => {
    const zone = zoneRef.current;
    const hero = heroRef.current;
    const inner = heroInnerRef.current;
    const layer = shardLayerRef.current;

    if (!zone || !hero || !inner || !layer) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reduceMotion) return;

    // Higher = follows the scroll faster, lower = floatier.
    const SMOOTHING = 10;

    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const smooth = (v) => {
      v = clamp(v, 0, 1);
      return v * v * (3 - 2 * v);
    };

    let shards = [];
    let runway = 1;
    let ready = false;
    let lastW = 0;
    let lastH = 0;

    let frame = null;
    let lastTime = 0;
    let target = 0;
    let current = 0;

    let rebuildTimer = null;
    let destroyed = false;

    // Remembers what is already applied to the DOM
    const view = {
      open: null,
      shattering: null,
      gone: null,
      revealing: null,
      crack: -1,
      reveal: -1,
    };

    /* ---- let the sticky hero escape clipping parents ---- */
    const restoreList = [];
    let parent = zone.parentElement;

    while (
      parent &&
      parent !== document.body &&
      parent !== document.documentElement
    ) {
      const style = getComputedStyle(parent);
      const hidesOverflow = [style.overflowX, style.overflowY].some(
        (v) => ['hidden', 'auto', 'scroll', 'overlay'].includes(v)
      );

      if (hidesOverflow && parent.scrollHeight <= parent.clientHeight + 1) {
        restoreList.push({
          element: parent,
          x: parent.style.overflowX,
          y: parent.style.overflowY,
        });

        parent.style.overflowX = 'clip';
        parent.style.overflowY = 'clip';
      }

      parent = parent.parentElement;
    }

    /* ---- build the glass pieces ---- */
    function buildShards() {
      const width = hero.offsetWidth;
      const height = hero.offsetHeight;

      if (!width || !height) return;

      lastW = width;
      lastH = height;
      ready = true;

      runway = height * 1.8;

      zone.style.setProperty('--hero-h', `${height}px`);
      zone.style.setProperty('--runway', `${runway}px`);

      layer.replaceChildren();
      shards = [];

      const random = mulberry32(2026);
      const diagonal = Math.hypot(width, height);

      const centerX = width * 0.64;
      const centerY = height * 0.4;

      // Fewer pieces on phones / low-core devices = fewer big GPU layers.
      const lowPower =
        window.innerWidth < 768 ||
        (navigator.hardwareConcurrency &&
          navigator.hardwareConcurrency <= 4);

      const rays = lowPower ? 6 : 8;
      const radii = [diagonal * 0.19, diagonal * 1.5];

      const angles = [];

      for (let i = 0; i < rays; i++) {
        angles.push(
          ((i + (random() - 0.5) * 0.35) / rays) * Math.PI * 2
        );
      }

      const rings = radii.map((radius, ringIndex) =>
        angles.map((angle) => {
          const adjustedAngle = angle + (random() - 0.5) * 0.1;
          const adjustedRadius =
            ringIndex === 1
              ? radius
              : radius * (0.85 + random() * 0.3);

          return [
            centerX + Math.cos(adjustedAngle) * adjustedRadius,
            centerY + Math.sin(adjustedAngle) * adjustedRadius,
          ];
        })
      );

      const polygons = [];

      for (let i = 0; i < rays; i++) {
        const next = (i + 1) % rays;

        polygons.push([
          [centerX, centerY],
          rings[0][i],
          rings[0][next],
        ]);

        polygons.push([
          rings[0][i],
          rings[0][next],
          rings[1][next],
          rings[1][i],
        ]);
      }

      const template = inner.cloneNode(true);

      template.classList.add('shard-copy');
      template.style.visibility = 'visible';

      template.querySelectorAll('.reveal').forEach((element) => {
        element.classList.remove(
          'reveal',
          'visible',
          'delay-1',
          'delay-2'
        );

        element.style.opacity = '1';
        element.style.transform = 'none';
      });

      const svgNS = 'http://www.w3.org/2000/svg';

      polygons.forEach((polygon) => {
        const xs = polygon.map((point) => point[0]);
        const ys = polygon.map((point) => point[1]);

        const left = Math.max(0, Math.floor(Math.min(...xs)));
        const top = Math.max(0, Math.floor(Math.min(...ys)));
        const right = Math.min(width, Math.ceil(Math.max(...xs)));
        const bottom = Math.min(height, Math.ceil(Math.max(...ys)));

        const pieceWidth = right - left;
        const pieceHeight = bottom - top;

        if (pieceWidth <= 1 || pieceHeight <= 1) return;

        const localPoints = polygon.map(([x, y]) => [
          x - left,
          y - top,
        ]);

        const clipPath =
          'polygon(' +
          localPoints
            .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
            .join(',') +
          ')';

        const shard = document.createElement('div');

        shard.className = 'shard';
        shard.style.left = `${left}px`;
        shard.style.top = `${top}px`;
        shard.style.width = `${pieceWidth}px`;
        shard.style.height = `${pieceHeight}px`;
        shard.style.clipPath = clipPath;
        shard.style.webkitClipPath = clipPath;
        shard.style.transformOrigin = '50% 50%';

        const copy = template.cloneNode(true);

        copy.style.left = `${-left}px`;
        copy.style.top = `${-top}px`;
        copy.style.width = `${width}px`;
        copy.style.height = `${height}px`;
        copy.style.minHeight = `${height}px`;

        shard.appendChild(copy);

        const shine = document.createElement('div');
        shine.className = 'shard-shine';
        shine.style.background =
          `linear-gradient(${Math.round(random() * 360)}deg, ` +
          'rgba(255,255,255,0.32), transparent 55%, ' +
          'rgba(255,255,255,0.13))';

        shard.appendChild(shine);

        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('class', 'shard-edge');
        svg.setAttribute('viewBox', `0 0 ${pieceWidth} ${pieceHeight}`);
        svg.setAttribute('preserveAspectRatio', 'none');

        const points = localPoints
          .map(([x, y]) => `${x},${y}`)
          .join(' ');

        svg.innerHTML = `
          <polygon class="edge-dark" points="${points}" />
          <polygon class="edge-light" points="${points}" />
        `;

        shard.appendChild(svg);
        layer.appendChild(shard);

        const gx =
          polygon.reduce((sum, point) => sum + point[0], 0) /
          polygon.length;

        const gy =
          polygon.reduce((sum, point) => sum + point[1], 0) /
          polygon.length;

        const dx = gx - centerX;
        const dy = gy - centerY;
        const distance = Math.hypot(dx, dy) || 1;

        const directionX = dx / distance;
        const directionY = dy / distance;

        const distanceFactor = clamp(
          distance / (diagonal * 0.65),
          0,
          1
        );

        shards.push({
          element: shard,
          last: -1,
          start: 0.04 + distanceFactor * 0.15 + random() * 0.04,
          x:
            directionX * (220 + random() * 200) +
            (random() - 0.5) * 35,
          y: directionY * (170 + random() * 150) + 120,
          rotation: (random() - 0.5) * 65,
          fall: 220 + random() * 250,
        });
      });
    }

    /* ---- apply one frame for a given progress (0 → 1) ---- */
    function apply(progress) {
      const open = progress > 0.005;
      const gone = progress >= 0.97;
      const shattering = open && !gone;

      if (open !== view.open) {
        view.open = open;
        hero.classList.toggle('is-open', open);
        inner.style.visibility = open ? 'hidden' : 'visible';

        // Glass is kept alive at 1% opacity so the browser has it
        // rendered and ready before the first crack.
        layer.style.opacity = open ? '1' : '0.01';
      }

      if (shattering !== view.shattering) {
        view.shattering = shattering;
        hero.classList.toggle('is-shattering', shattering);
      }

      if (gone !== view.gone) {
        view.gone = gone;
        hero.classList.toggle('is-gone', gone);
        hero.style.visibility = gone ? 'hidden' : 'visible';
        layer.style.visibility = gone ? 'hidden' : 'visible';
      }

      // Crack lines + shine
      const crack = smooth((progress - 0.005) / 0.16);

      if (
        crack !== view.crack &&
        (Math.abs(crack - view.crack) > 0.001 ||
          crack === 0 ||
          crack === 1)
      ) {
        view.crack = crack;
        layer.style.setProperty('--crack', crack.toFixed(3));
      }

      // Contact section fades in while the glass falls away
      const reveal = smooth((progress - 0.38) / 0.42);

      if (
        reveal !== view.reveal &&
        (Math.abs(reveal - view.reveal) > 0.0005 ||
          reveal === 0 ||
          reveal === 1)
      ) {
        view.reveal = reveal;
        zone.style.setProperty('--reveal', reveal.toFixed(3));
      }

      // Promote the contact content to its own GPU layer only while
      // it is fading, so the fade doesn't repaint the whole form.
      const revealing = open && reveal < 1;

      if (revealing !== view.revealing) {
        view.revealing = revealing;
        zone.classList.toggle('is-revealing', revealing);
      }

      // Shards
      const breakProgress = clamp(
        (progress - 0.025) / 0.91,
        0,
        1
      );

      for (let i = 0; i < shards.length; i++) {
        const shard = shards[i];

        const local = clamp(
          (breakProgress - shard.start) / (1 - shard.start),
          0,
          1
        );

        // nothing changed for this piece, so skip the DOM write
        if (local === shard.last) continue;
        shard.last = local;

        const movement = smooth(local);
        const falling = local * local;

        const x = shard.x * movement;
        const y = shard.y * movement + shard.fall * falling;
        const rotation = shard.rotation * movement;

        // stays fully solid for the first half, then fades out
        const fade = clamp((local - 0.45) / 0.55, 0, 1);
        const opacity = 1 - fade * fade;

        shard.element.style.transform =
          `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) ` +
          `rotate(${rotation.toFixed(3)}deg)`;

        shard.element.style.opacity = opacity.toFixed(3);
      }
    }

    function readTarget() {
      target = ready
        ? clamp(-zone.getBoundingClientRect().top / runway, 0, 1)
        : 0;
    }

    /* ---- animation loop: eases progress toward the scroll position ---- */
    function loop(now) {
      frame = null;
      if (destroyed) return;

      readTarget();

      const dt = lastTime
        ? Math.min(Math.max((now - lastTime) / 1000, 0), 0.05)
        : 1 / 60;

      lastTime = now;

      const diff = target - current;

      if (Math.abs(diff) < 0.0002) {
        current = target;
      } else {
        current += diff * (1 - Math.exp(-dt * SMOOTHING));
      }

      apply(current);

      if (current !== target) {
        frame = requestAnimationFrame(loop);
      } else {
        lastTime = 0;
      }
    }

    function requestRender() {
      if (frame !== null || destroyed) return;
      frame = requestAnimationFrame(loop);
    }

    function rebuild() {
      clearTimeout(rebuildTimer);

      rebuildTimer = setTimeout(() => {
        if (destroyed) return;

        // only rebuild when the hero size really changed
        if (
          hero.offsetWidth === lastW &&
          hero.offsetHeight === lastH
        ) {
          return;
        }

        buildShards();
        readTarget();
        current = target;
        apply(current);
      }, 180);
    }

    buildShards();
    readTarget();
    current = target;
    apply(current);

    window.addEventListener('scroll', requestRender, {
      passive: true,
      capture: true,
    });

    window.addEventListener('resize', rebuild);

    let resizeObserver;

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(rebuild);
      resizeObserver.observe(hero);
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!destroyed) rebuild();
      });
    }

    return () => {
      destroyed = true;
      clearTimeout(rebuildTimer);

      if (frame !== null) cancelAnimationFrame(frame);

      window.removeEventListener('scroll', requestRender, true);
      window.removeEventListener('resize', rebuild);

      if (resizeObserver) resizeObserver.disconnect();

      hero.classList.remove(
        'is-open',
        'is-shattering',
        'is-gone'
      );

      hero.style.visibility = '';
      inner.style.visibility = '';
      layer.style.visibility = '';
      layer.style.opacity = '';
      layer.style.removeProperty('--crack');
      layer.replaceChildren();

      zone.classList.remove('is-revealing');
      zone.style.removeProperty('--reveal');

      restoreList.forEach(({ element, x, y }) => {
        element.style.overflowX = x;
        element.style.overflowY = y;
      });
    };
  }, []);

  /* -------------------------------------------------------
     SCROLL TO FORM
  ------------------------------------------------------- */
  const scrollToForm = (event) => {
    event.preventDefault();

    const target = document.getElementById('contactForm');

    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
      });
    }
  };

  /* -------------------------------------------------------
     FORMSPREE SUBMISSION
  ------------------------------------------------------- */
  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;

    if (!form.reportValidity()) return;
    if (sending) return;

    if (FORMSPREE_ID === 'YOUR_FORM_ID') {
      showStatus(
        'Before using the form, replace YOUR_FORM_ID with your Formspree form ID in Contact.js.',
        'error'
      );
      return;
    }

    const data = new FormData(form);

    if (data.get('_gotcha')) return;

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const project = data.get('project') || 'Not specified';
    const budget = data.get('budget') || 'Not specified';
    const message = String(data.get('message') || '').trim();

    setSending(true);
    showStatus('Sending your message...', 'info');

    try {
      const response = await fetch(
        `https://formspree.io/f/${FORMSPREE_ID}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name,
            email,
            project_type: project,
            estimated_budget: budget,
            message,
            _subject: `Portfolio inquiry from ${name}`,
          }),
        }
      );

      if (response.ok) {
        showStatus(
          "Thanks! Your message has been sent. I'll get back to you soon.",
          'success'
        );

        form.reset();
      } else {
        showStatus(
          `Something went wrong sending your message. Please email me directly at ${CONTACT_EMAIL}.`,
          'error'
        );
      }
    } catch (error) {
      showStatus(
        `Could not send your message. Please check your connection or email me directly at ${CONTACT_EMAIL}.`,
        'error'
      );
    } finally {
      setSending(false);
    }
  };

  /* -------------------------------------------------------
     PAGE
  ------------------------------------------------------- */
  return (
    <main className="contact-page" ref={pageRef}>
      <div className="shatter-zone" ref={zoneRef}>
        {/* HERO */}
        <section className="contact-hero" ref={heroRef}>
          <div
            className="hero-inner"
            ref={heroInnerRef}
          >
            <div className="container-wide">
              <div className="hero-topline reveal">
                <span className="eyebrow">
                  <span className="eyebrow-dot"></span>
                  Your next project starts here
                </span>

                <span className="section-label">
                  Contact / 2026
                </span>
              </div>

              <h1 className="hero-title display-text reveal delay-1">
                <span className="line">
                  LET&apos;S
                </span>

                <span className="second-line">
                  <span>CONNECT.</span>
                </span>
              </h1>

              <div className="hero-bottom reveal delay-2">
                <p className="hero-description">
                  Have an idea, a project, or just want to talk code? I&apos;m all
                  ears. <strong>Tell me what you&apos;re thinking.</strong>{' '}
                  Let&apos;s see what we can create.
                </p>

                <div className="availability">
                  <span className="availability-dot"></span>
                  OPEN TO DISCUSSING PROJECTS
                </div>
              </div>
            </div>
          </div>

          {/* GENERATED GLASS SHARDS */}
          <div
            className="shatter-layer"
            ref={shardLayerRef}
            aria-hidden="true"
          ></div>
        </section>

        {/* CONTACT SECTION */}
        <section className="contact-section">
          <div className="container-wide">
            <div className="contact-layout">
              {/* CONTACT INFORMATION */}
              <aside className="contact-info reveal">
                <div className="eyebrow">
                  01 / Get in touch
                </div>

                <h2 className="info-heading display-text">
                  SAY
                  <br />
                  HELLO<span className="red">.</span>
                </h2>

                <p className="info-description">
                  Whether you need a website built from scratch, want to improve
                  an existing one, or have an interesting idea, send me a message.
                </p>

                <div className="info-list">
                  <div className="info-item">
                    <span className="info-icon">
                      <i className="bi bi-envelope"></i>
                    </span>

                    <div>
                      <small>Email me</small>
                      <a href={`mailto:${CONTACT_EMAIL}`}>
                        {CONTACT_EMAIL}
                      </a>
                    </div>
                  </div>

                  <div className="info-item">
                    <span className="info-icon">
                      <i className="bi bi-geo-alt"></i>
                    </span>

                    <div>
                      <small>Based in</small>
                      <span className="info-value">
                        Karachi, Pakistan
                      </span>
                    </div>
                  </div>

                  <div className="info-item">
                    <span className="info-icon">
                      <i className="bi bi-code-slash"></i>
                    </span>

                    <div>
                      <small>What I do</small>
                      <span className="info-value">
                        Web Development
                      </span>
                    </div>
                  </div>

                  <div className="info-item">
                    <span className="info-icon">
                      <i className="bi bi-clock"></i>
                    </span>

                    <div>
                      <small>Response time</small>
                      <span className="info-value">
                        As soon as I can
                      </span>
                    </div>
                  </div>
                </div>

                <div className="social-area">
                  <h3 className="social-title">
                    Find me around the web
                  </h3>

                  <div className="social-links">
                    {SOCIAL_LINKS.map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        className="social-link"
                        aria-label={social.label}
                        target={
                          social.url === '#'
                            ? undefined
                            : '_blank'
                        }
                        rel={
                          social.url === '#'
                            ? undefined
                            : 'noreferrer'
                        }
                      >
                        <i className={`bi ${social.icon}`}></i>
                      </a>
                    ))}
                  </div>
                </div>
              </aside>

              {/* CONTACT FORM */}
              <div className="form-panel reveal delay-1">
                <div className="form-top">
                  <h2 className="form-heading">
                    TELL ME
                    <br />
                    ABOUT IT.
                  </h2>

                  <span className="form-index">
                    FORM / 001
                  </span>
                </div>

                <p className="form-intro">
                  Fill in the details below and hit send. Your message goes
                  straight to my inbox.
                </p>

                <form
                  id="contactForm"
                  onSubmit={handleSubmit}
                >
                  {/* HONEYPOT */}
                  <input
                    type="text"
                    name="_gotcha"
                    tabIndex="-1"
                    autoComplete="off"
                    style={{ display: 'none' }}
                  />

                  <div className="form-row">
                    <div className="form-group">
                      <label
                        htmlFor="name"
                        className="form-label"
                      >
                        Your name <span className="required">*</span>
                      </label>

                      <SmoothCaretField
                        type="text"
                        id="name"
                        name="name"
                        placeholder="What should I call you?"
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label
                        htmlFor="email"
                        className="form-label"
                      >
                        Your email <span className="required">*</span>
                      </label>

                      <SmoothCaretField
                        type="text"
                        inputMode="email"
                        id="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        autoCapitalize="off"
                        spellCheck="false"
                        pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                        title="Please enter a valid email address, like you@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label
                      htmlFor="project"
                      className="form-label"
                    >
                      What do you need?
                    </label>

                    <select
                      id="project"
                      name="project"
                      className="form-select"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Select a project type
                      </option>
                      <option>Frontend Development</option>
                      <option>Backend Development</option>
                      <option>Full-Stack Website</option>
                      <option>Responsive Web Design</option>
                      <option>UI &amp; Web Animations</option>
                      <option>Website Improvements</option>
                      <option>Something Else</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label
                      htmlFor="budget"
                      className="form-label"
                    >
                      Estimated budget
                    </label>

                    <select
                      id="budget"
                      name="budget"
                      className="form-select"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Select a budget range
                      </option>
                      <option>Let&apos;s discuss</option>
                      <option>Under PKR 10,000</option>
                      <option>PKR 10,000 – 30,000</option>
                      <option>PKR 30,000 – 60,000</option>
                      <option>PKR 60,000+</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label
                      htmlFor="message"
                      className="form-label"
                    >
                      Your message <span className="required">*</span>
                    </label>

                    <SmoothCaretField
                      multiline
                      id="message"
                      name="message"
                      placeholder="Tell me about your idea, goals, or the problem you want to solve..."
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="form-submit"
                    disabled={sending}
                  >
                    <span>
                      {sending
                        ? 'SENDING...'
                        : 'SEND YOUR MESSAGE'}
                    </span>

                    <i className="bi bi-arrow-up-right"></i>
                  </button>

                  <p className="form-note">
                    Your message is sent straight to my inbox. Nothing is stored
                    on this page.
                  </p>

                  <div
                    className={`form-status${
                      statusType ? ` is-${statusType}` : ''
                    }`}
                    id="formStatus"
                    role="status"
                    aria-live="polite"
                    style={{
                      display: status ? 'block' : 'none',
                    }}
                  >
                    {status}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* BOTTOM BANNER */}
      <section className="bottom-banner">
        <div className="container-wide">
          <div className="banner-content reveal">
            <div>
              <div className="eyebrow">
                No idea is too early
              </div>

              <h2 className="banner-title display-text">
                GOOD THINGS
                <br />
                START WITH <span>HELLO.</span>
              </h2>
            </div>

            <div className="banner-copy">
              You don&apos;t need every detail figured out. Start with an idea,
              a question, or a simple hello.

              <br />

              <a
                href="#contactForm"
                onClick={scrollToForm}
              >
                LET&apos;S START HERE
                <i className="bi bi-arrow-up-right"></i>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;