import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import './About.css';

const PORTRAIT_SRC = '/portrait.png';
const EASE = [0.2, 0.7, 0.2, 1];

/* =====================================================
   PERSONAL CONTENT
===================================================== */

const FACTS = [
  ['BASED IN', 'Karachi, Pakistan'],
  ['STUDYING', 'Software Engineering'],
  ['BUILDING', 'Web Applications'],
  ['APPROACH', 'Learn by Building'],
];

const JOURNEY = [
  {
    num: '01',
    date: 'THE START',
    title: 'CURIOUS ABOUT THE WEB.',
    text: 'My interest in software development grew from wanting to understand how websites and digital products actually work. What starts as a visual interface is only one part of the bigger picture, and I wanted to explore everything behind it.',
    tag: 'WEB DEVELOPMENT',
  },
  {
    num: '02',
    date: 'BUILDING THE FOUNDATION',
    title: 'TURNING CURIOSITY INTO SKILLS.',
    text: 'I began pursuing Software Engineering at Aptech, developing my understanding of programming, web technologies, and the logic behind applications. Every new concept gave me another reason to experiment and build something of my own.',
    tag: 'APTECH · SOFTWARE ENGINEERING',
  },
  {
    num: '03',
    date: 'WHERE I AM NOW',
    title: 'GROWING WITH EVERY STEP.',
    text: "I'm continuing to strengthen my understanding of software development, exploring new concepts, and becoming more confident in turning ideas into practical solutions. There's always something new to learn, and that's what keeps me moving forward.",
    tag: 'LEARNING · EXPLORING · IMPROVING',
  },
];

const CURRENTLY = [
  {
    number: '01',
    title: 'EXPLORING',
    text: 'Going beyond familiar concepts, experimenting with new ideas, and discovering different ways to approach development challenges.',
  },
  {
    number: '02',
    title: 'UNDERSTANDING',
    text: 'Looking deeper into how complete applications work, from the experience people interact with to the logic operating behind it.',
  },
  {
    number: '03',
    title: 'CREATING',
    text: 'Turning ideas into practical projects, learning from what works, and improving the details with every iteration.',
  },
];

/* =====================================================
   REUSABLE ANIMATION HELPERS
===================================================== */

function Reveal({
  as = 'div',
  delay = 0,
  y = 35,
  className,
  style,
  children,
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];

  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

function MaskLine({ children, delay = 0, style }) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      className="mask"
      initial={reduce ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
    >
      <motion.span
        className="mask-inner"
        style={style}
        variants={{
          hidden: { y: '115%' },
          visible: {
            y: '0%',
            transition: { duration: 0.95, delay, ease: EASE },
          },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

function MaskLines({ lines, delay = 0 }) {
  return (
    <>
      {lines.map((line, index) => (
        <MaskLine key={index} delay={delay + index * 0.12}>
          {line}
        </MaskLine>
      ))}
    </>
  );
}

function ScrollWord({ children, progress, range, className }) {
  const opacity = useTransform(progress, range, [0.16, 1]);

  return (
    <motion.span className={className} style={{ opacity }}>
      {children}
    </motion.span>
  );
}

function ScrollWords({ parts, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.5'],
  });

  const words = parts.flatMap((part) =>
    part.text
      .trim()
      .split(/\s+/)
      .map((word) => ({ word, className: part.className }))
  );

  return (
    <h2 className={className} ref={ref}>
      {words.map((item, index) => {
        const start = index / words.length;
        const end = Math.min(1, start + 2 / words.length);

        return (
          <React.Fragment key={index}>
            {reduce ? (
              <span className={item.className}>{item.word}</span>
            ) : (
              <ScrollWord
                progress={scrollYProgress}
                range={[start, end]}
                className={item.className}
              >
                {item.word}
              </ScrollWord>
            )}{' '}
          </React.Fragment>
        );
      })}
    </h2>
  );
}

/* =====================================================
   SPLIT TEXT (letter by letter)
   Each letter becomes its own <span class="mh-ch">.
   The hero effect below switches the class "is-over" on
   only the letters that touch the portrait.
===================================================== */

function Split({ lines }) {
  return (
    <span className="mh-split">
      {lines.map((line, lineIndex) => (
        <React.Fragment key={lineIndex}>
          {lineIndex > 0 && <br />}
          {line.split(' ').map((word, wordIndex) => (
            <React.Fragment key={wordIndex}>
              {wordIndex > 0 && ' '}
              <span className="mh-word">
                {Array.from(word).map((char, charIndex) => (
                  <span className="mh-ch" key={charIndex}>
                    {char}
                  </span>
                ))}
              </span>
            </React.Fragment>
          ))}
        </React.Fragment>
      ))}
    </span>
  );
}

/* =====================================================
   FLYING CUBE
   rest in the intro -> zoom to screen centre -> hold ->
   zoom out and settle in the Journey header.
===================================================== */

const CUBE_FACES = [
  ['f-front', 'IDEAS'],
  ['f-back', 'BUILD'],
  ['f-right', 'LEARN'],
  ['f-left', 'MAKE'],
  ['f-top', 'THINK'],
  ['f-bottom', 'GROW'],
];

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* Tweak these to change the feel */
const ZOOM_IN_END = 0.3;
const HOLD_END = 0.5;
const START_AT = 0.6;
const END_AT = 0.55;
const ZOOM_SIZE = 0.62;

function FlyingCube({ pageRef, startRef, endRef }) {
  const flyRef = useRef(null);
  const cubeRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const page = pageRef.current;
    const fly = flyRef.current;
    const cube = cubeRef.current;
    const startSlot = startRef.current;
    const endSlot = endRef.current;

    if (!page || !fly || !cube || !startSlot || !endSlot) return;

    let raf = 0;

    const update = () => {
      raf = 0;

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const pageRect = page.getBoundingClientRect();
      const a = startSlot.getBoundingClientRect();
      const b = endSlot.getBoundingClientRect();

      const size = a.width;

      const ps = -pageRect.top;

      const sx = a.left - pageRect.left + size / 2;
      const sy = a.top - pageRect.top + size / 2;

      const ex = b.left - pageRect.left + b.width / 2;
      const ey = b.top - pageRect.top + b.height / 2;

      const cx = vw / 2 - pageRect.left;
      const cy = ps + vh / 2;

      const zoom = (Math.min(vw, vh) * ZOOM_SIZE) / size;

      const scrollStart = sy - vh * START_AT;
      const scrollEnd = ey - vh * END_AT;
      const span = scrollEnd - scrollStart;

      let t = span > 0 ? (ps - scrollStart) / span : ps > sy ? 1 : 0;
      if (reduce) t = 0;

      let x;
      let y;
      let k;

      if (t <= 0) {
        x = sx;
        y = sy;
        k = 1;
      } else if (t < ZOOM_IN_END) {
        const e = ease(t / ZOOM_IN_END);
        x = lerp(sx, cx, e);
        y = lerp(sy, cy, e);
        k = lerp(1, zoom, e);
      } else if (t < HOLD_END) {
        x = cx;
        y = cy;
        k = zoom;
      } else if (t < 1) {
        const e = ease((t - HOLD_END) / (1 - HOLD_END));
        x = lerp(cx, ex, e);
        y = lerp(cy, ey, e);
        k = lerp(zoom, 1, e);
      } else {
        x = ex;
        y = ey;
        k = 1;
      }

      fly.style.transform = `translate3d(${x - size / 2}px, ${
        y - size / 2
      }px, 0) scale(${k})`;

      if (!reduce) {
        cube.style.transform = `rotateX(${-35 + ps * 0.24}deg) rotateY(${
          -120 + ps * 0.52
        }deg)`;
      } else {
        cube.style.transform = 'rotateX(-25deg) rotateY(-35deg)';
      }

      fly.style.visibility = 'visible';
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);

    let resizeObserver;

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(page);
      resizeObserver.observe(startSlot);
      resizeObserver.observe(endSlot);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [pageRef, startRef, endRef, reduce]);

  return (
    <div
      className="about-cube-scene"
      ref={flyRef}
      style={{ visibility: 'hidden' }}
      aria-hidden="true"
    >
      <div className="about-cube" ref={cubeRef}>
        {CUBE_FACES.map(([className, label]) => (
          <div key={className} className={`about-cube-face ${className}`}>
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =====================================================
   JOURNEY LINE
   Reads first, writes after, and only writes when a value
   changed — so scrolling never forces a layout.
===================================================== */

const DOT_CENTER = 14.5;
const TRIGGER = 0.6;

function JourneyLine({ listRef }) {
  const trackRef = useRef(null);
  const fillRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;

    if (!list || !track || !fill) return;

    const items = Array.from(list.querySelectorAll('.about-journey-item'));
    if (items.length < 2) return;

    const first = items[0];
    const last = items[items.length - 1];

    let raf = 0;
    let lastStart = -1;
    let lastLength = -1;
    let lastProgress = -1;

    const update = () => {
      raf = 0;

      /* ---- READ ---- */
      const startOffset = first.offsetTop + DOT_CENTER;
      const endOffset = last.offsetTop + DOT_CENTER;
      const length = Math.max(0, endOffset - startOffset);

      const startY = list.getBoundingClientRect().top + startOffset;
      const reached = window.innerHeight * TRIGGER - startY;
      const progress =
        length > 0 ? Math.min(1, Math.max(0, reached / length)) : 0;

      /* ---- WRITE ---- */
      if (startOffset !== lastStart || length !== lastLength) {
        lastStart = startOffset;
        lastLength = length;
        track.style.top = `${startOffset}px`;
        track.style.bottom = 'auto';
        track.style.height = `${length}px`;
      }

      if (progress !== lastProgress) {
        lastProgress = progress;
        fill.style.transform = `scaleY(${progress})`;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);

    let resizeObserver;

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(list);
      items.forEach((item) => resizeObserver.observe(item));
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [listRef]);

  return (
    <div className="about-journey-track" ref={trackRef} aria-hidden="true">
      <span
        className="about-journey-fill"
        ref={fillRef}
        style={{ transform: 'scaleY(0)' }}
      />
    </div>
  );
}

/* Magnetic contact link. */

function Magnetic({ children }) {
  const x = useSpring(useMotionValue(0), {
    stiffness: 200,
    damping: 15,
    mass: 0.4,
  });

  const y = useSpring(useMotionValue(0), {
    stiffness: 200,
    damping: 15,
    mass: 0.4,
  });

  const onMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    x.set((event.clientX - (rect.left + rect.width / 2)) * 0.3);
    y.set((event.clientY - (rect.top + rect.height / 2)) * 0.3);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className="about-magnetic"
      style={{ x, y }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

/* =====================================================
   PAGE
===================================================== */

function About() {
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const circleRef = useRef(null);
  const titleRef = useRef(null);
  const imageRef = useRef(null);
  const journeyListRef = useRef(null);
  const perspectiveRef = useRef(null);
  const closingRef = useRef(null);
  const cubeStartRef = useRef(null);
  const cubeEndRef = useRef(null);

  /* Shared between the preloader and the hero effect */
  const alphaRef = useRef(null);
  const wakeRef = useRef(null);

  const [ready, setReady] = useState(false);

  const reduce = useReducedMotion();

  /* =================================================
     PRELOAD
     Loads + decodes the portrait ONCE, waits for the fonts,
     reads the portrait's transparency for the letter effect,
     and only then lets the hero entrance animations start.
     A 3s safety timeout means the page can never stay blank.
  ================================================= */

  useEffect(() => {
    let cancelled = false;

    const img = new Image();
    img.decoding = 'async';
    img.src = PORTRAIT_SRC;

    const imageDone = (
      img.decode
        ? img.decode()
        : new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          })
    )
      .then(() => {
        if (cancelled) return;

        try {
          const scale = Math.min(1, 480 / img.naturalWidth);
          const w = Math.max(1, Math.round(img.naturalWidth * scale));
          const h = Math.max(1, Math.round(img.naturalHeight * scale));

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;

          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, w, h);

          alphaRef.current = { data: ctx.getImageData(0, 0, w, h).data, w, h };
        } catch (error) {
          alphaRef.current = null;
        }

        if (wakeRef.current) wakeRef.current(600);
      })
      .catch(() => {});

    const fontsDone =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    const timeout = new Promise((resolve) => setTimeout(resolve, 3000));

    Promise.race([Promise.all([imageDone, fontsDone]), timeout]).then(() => {
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  /* Page progress */

  const { scrollYProgress: pageProgress } = useScroll();

  const progressX = useSpring(pageProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  /* Hero parallax */

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const heroFade = useTransform(heroProgress, [0, 0.85], [1, 0]);
  const imageWrapY = useTransform(heroProgress, [0, 1], [0, -110]);
  const textY = useTransform(heroProgress, [0, 1], [0, 50]);
  const titleY = useTransform(heroProgress, [0, 1], [0, 130]);

  /* Hero mouse tilt */

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const spring = { stiffness: 90, damping: 18, mass: 0.6 };

  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-16, 16]), spring);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), spring);
  const shiftX = useSpring(useTransform(mx, [-0.5, 0.5], [-24, 24]), spring);

  const handleHeroMove = (event) => {
    if (reduce) return;

    mx.set(event.clientX / window.innerWidth - 0.5);
    my.set(event.clientY / window.innerHeight - 0.5);
  };

  const handleHeroLeave = () => {
    mx.set(0);
    my.set(0);
  };

  /* Personal statement background movement */

  const { scrollYProgress: perspectiveProgress } = useScroll({
    target: perspectiveRef,
    offset: ['start end', 'end start'],
  });

  const ghostX = useTransform(perspectiveProgress, [0, 1], ['12%', '-18%']);
  const stampRotate = useTransform(perspectiveProgress, [0, 1], [-120, 220]);

  /* Closing heading movement */

  const { scrollYProgress: closingProgress } = useScroll({
    target: closingRef,
    offset: ['start end', 'end end'],
  });

  const closeLeft = useTransform(closingProgress, [0, 0.8], ['-12%', '0%']);
  const closeRight = useTransform(closingProgress, [0, 0.8], ['12%', '0%']);

  /* =================================================
     HERO EFFECTS — ONE LOOP FOR EVERYTHING
     1) keeps the white "less is more." clip aligned to the circle
     2) turns letters white where they touch the portrait

     The loop only runs while something is actually moving
     (entrance animation, scroll, mouse, springs settling) and
     goes fully idle otherwise, so it costs nothing at rest.
  ================================================= */

  useEffect(() => {
    if (!ready) return;

    const hero = heroRef.current;
    const circle = circleRef.current;
    const title = titleRef.current;
    const img = imageRef.current;

    if (!hero || !circle || !title || !img) return;

    const chars = Array.from(hero.querySelectorAll('.mh-ch'));
    const states = new Array(chars.length).fill(false);

    let raf = 0;
    let activeUntil = 0;
    let lastLetters = 0;
    let lastClip = '';
    let visible = true;

    const updateClip = () => {
      const circleRect = circle.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();

      const radius = circle.offsetWidth / 2;
      const x = circleRect.left + circleRect.width / 2 - titleRect.left;
      const y = circleRect.top + circleRect.height / 2 - titleRect.top;

      const key = `${radius}|${x.toFixed(1)}|${y.toFixed(1)}`;
      if (key === lastClip) return;
      lastClip = key;

      title.style.setProperty('--circle-radius', `${radius}px`);
      title.style.setProperty('--circle-x', `${x}px`);
      title.style.setProperty('--circle-y', `${y}px`);
    };

    const updateLetters = () => {
      const alpha = alphaRef.current;
      if (!alpha) return;

      const r = img.getBoundingClientRect();
      if (!r.width || !r.height) return;

      const { data, w, h } = alpha;

      // Read phase
      const next = chars.map((el) => {
        const c = el.getBoundingClientRect();
        const x = c.left + c.width / 2;
        const y = c.top + c.height / 2;

        if (x < r.left || x > r.right || y < r.top || y > r.bottom) {
          return false;
        }

        const px = Math.min(w - 1, Math.floor(((x - r.left) / r.width) * w));
        const py = Math.min(h - 1, Math.floor(((y - r.top) / r.height) * h));

        return data[(py * w + px) * 4 + 3] > 60;
      });

      // Write phase
      next.forEach((over, index) => {
        if (over !== states[index]) {
          states[index] = over;
          chars[index].classList.toggle('is-over', over);
        }
      });
    };

    const tick = (now) => {
      raf = 0;
      if (!visible) return;

      updateClip();

      if (now - lastLetters > 50) {
        lastLetters = now;
        updateLetters();
      }

      if (now < activeUntil) raf = requestAnimationFrame(tick);
    };

    const wake = (ms = 1500) => {
      activeUntil = Math.max(activeUntil, performance.now() + ms);
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };

    wakeRef.current = wake;

    const onScroll = () => wake(250);
    const onResize = () => wake(400);
    const onMouse = () => wake(1500);
    const onAnim = () => wake(250);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    hero.addEventListener('mousemove', onMouse);
    hero.addEventListener('mouseleave', onMouse);
    hero.addEventListener('animationend', onAnim);

    let observer;

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake(400);
      });
      observer.observe(hero);
    }

    let resizeObserver;

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => wake(400));
      resizeObserver.observe(circle);
      resizeObserver.observe(title);
    }

    // Covers the whole hero entrance animation (about 1.9s).
    wake(3000);

    return () => {
      wakeRef.current = null;
      if (raf) cancelAnimationFrame(raf);

      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
      hero.removeEventListener('mousemove', onMouse);
      hero.removeEventListener('mouseleave', onMouse);
      hero.removeEventListener('animationend', onAnim);

      if (observer) observer.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [ready]);

  const scrollToIntro = (event) => {
    event.preventDefault();

    const target = document.getElementById('introduction');

    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      className={`about-page${ready ? ' is-ready' : ''}`}
      ref={pageRef}
    >
      <motion.div className="about-progress" style={{ scaleX: progressX }} />

      <FlyingCube
        pageRef={pageRef}
        startRef={cubeStartRef}
        endRef={cubeEndRef}
      />

      {/* =================================================
          HERO
      ================================================= */}

      <section
        className="mh-hero p-4 p-md-5"
        ref={heroRef}
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
      >
        <div className="mh-topline mh-anim-top">
          <span className="mh-status">
            <span className="mh-status-dot"></span>
            <Split lines={['DEVELOPER / CREATIVE THINKER']} />
          </span>
          <span>
            <Split lines={['INDEPENDENTLY BUILDING', 'MY OWN PATH — 2026']} />
          </span>
        </div>

        <motion.div
          className="mh-inner flex-grow-1 d-flex align-items-center"
          style={{ opacity: heroFade }}
        >
          <div className="row w-100 align-items-center g-0">
            <div
              className="col-12 col-md-4 order-2 order-md-1 text-center text-md-start position-relative mh-anim mh-a-text"
              style={{ zIndex: 20 }}
            >
              <motion.div style={{ y: textY }}>
                <p className="mh-text mx-auto mx-md-0 mb-0">
                  <Split
                    lines={[
                      "Hey, I'm Meer. I build for the web, explore new ideas, and enjoy turning a little curiosity into something real.",
                    ]}
                  />
                </p>
                <a href="#introduction" className="mh-readmore" onClick={scrollToIntro}>
                  <Split lines={['Read More']} />
                </a>
              </motion.div>
            </div>

            <motion.div
              className="col-12 col-md-4 order-1 order-md-2 mh-image-wrap"
              style={{ y: imageWrapY }}
            >
              <div className="mh-circle mh-anim mh-a-circle" ref={circleRef}>
                <span className="mh-orbit" aria-hidden="true"></span>
              </div>

              <motion.div
                className="mh-tilt"
                style={{
                  rotateX: reduce ? 0 : rotX,
                  rotateY: reduce ? 0 : rotY,
                  x: reduce ? 0 : shiftX,
                  transformPerspective: 900,
                }}
              >
                <img
                  className="mh-image mh-anim mh-a-image"
                  src={PORTRAIT_SRC}
                  alt="Portrait wearing a suit"
                  ref={imageRef}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </motion.div>
            </motion.div>

            <div
              className="col-12 col-md-4 order-3 d-flex align-items-center justify-content-center justify-content-md-start text-center text-md-start position-relative mh-anim mh-a-title"
              style={{ zIndex: 20 }}
            >
              <motion.div style={{ y: titleY }}>
                <h1 className="mh-title" id="mhTitle" ref={titleRef}>
                  <span className="mh-title-original">
                    less is
                    <br />
                    more.
                  </span>
                  <span className="mh-title-white" aria-hidden="true">
                    less is
                    <br />
                    more.
                  </span>
                </h1>
              </motion.div>
            </div>
          </div>
        </motion.div>

        <div className="mh-hero-bottom mh-anim-bottom">
          <p>
            <Split lines={['A LITTLE ABOUT ME', 'AND WHAT DRIVES ME.']} />
          </p>
          <p className="mh-bottom-right">
            <Split lines={['CURIOUS BY NATURE.', 'ALWAYS IN PROGRESS.']} />
          </p>
        </div>

        <a
          href="#introduction"
          className="mh-scroll"
          aria-label="Scroll to introduction"
          onClick={scrollToIntro}
        >
          <i className="bi bi-arrow-down"></i>
        </a>
      </section>

      {/* =================================================
          01 — INTRODUCTION
      ================================================= */}

      <section className="about-section about-intro" id="introduction">
        <Reveal className="about-eyebrow2">
          A LITTLE INTRODUCTION <span className="about-red">/ 01</span>
        </Reveal>

        <div className="about-intro-grid">
          <div className="about-intro-left">
            <Reveal className="about-intro-left-text">
              <span className="about-index">HEY, I&apos;M MEER.</span>

              <p className="about-side-note">
                A Software Engineering student interested in the process of
                turning ideas into working digital experiences.
              </p>
            </Reveal>

            {/* Start position of the cube */}
            <div
              className="about-cube-slot"
              ref={cubeStartRef}
              aria-hidden="true"
            />
          </div>

          <div className="about-intro-right">
            <ScrollWords
              className="about-big-copy"
              parts={[
                {
                  text: 'I enjoy exploring how digital experiences are',
                },
                {
                  text: 'designed, developed, and brought to life.',
                  className: 'about-red',
                },
              ]}
            />

            <Reveal as="p" className="about-small-copy">
              I&apos;m currently pursuing Software Engineering at Aptech.
              My interest lies in understanding how the web works, how
              applications are structured, and how thoughtful design can make
              technology easier to use.
            </Reveal>

            <Reveal as="p" className="about-small-copy" delay={0.1}>
              I learn best by getting involved in the process. Writing code,
              testing ideas, running into problems, and finding ways to improve
              them has become a big part of how I approach development.
            </Reveal>

            <Reveal delay={0.15}>
              <Link to="/work" className="about-text-link">
                A LOOK AT MY WORK
                <i className="bi bi-arrow-up-right"></i>
              </Link>
            </Reveal>
          </div>
        </div>

        <div className="about-facts">
          {FACTS.map(([label, value], index) => (
            <Reveal
              key={label}
              className="about-fact"
              delay={index * 0.08}
              y={24}
            >
              <span className="about-fact-label">{label}</span>
              <span className="about-fact-value">{value}</span>
            </Reveal>
          ))}
        </div>
      </section>

      {/* =================================================
          02 — MY JOURNEY
      ================================================= */}

      <section className="about-section about-journey">
        <div className="about-section-head">
          <div>
            <Reveal className="about-eyebrow2">
              THE ROAD SO FAR <span className="about-red">/ 02</span>
            </Reveal>

            <h2 className="about-heading" style={{ marginTop: 35 }}>
              <MaskLines
                lines={[
                  'FROM',
                  <>
                    CURIOSITY <span className="about-red">TO</span>
                  </>,
                  'CREATION.',
                ]}
              />
            </h2>
          </div>

          <div className="about-journey-aside">
            <Reveal as="p" className="about-side-note" delay={0.12}>
              Every step has added something to the way I think, learn, and
              approach building things.
            </Reveal>

            {/* Resting position of the cube */}
            <div
              className="about-cube-slot about-cube-slot--end"
              ref={cubeEndRef}
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="about-journey-list" ref={journeyListRef}>
          <JourneyLine listRef={journeyListRef} />

          {JOURNEY.map((step, index) => (
            <Reveal
              key={step.num}
              className="about-journey-item"
              delay={index * 0.06}
            >
              <span className="about-journey-dot" aria-hidden="true"></span>

              <span className="about-journey-num">{step.num}</span>

              <div className="about-journey-content">
                <span className="about-journey-date">{step.date}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <span className="about-journey-tag">{step.tag}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* =================================================
          03 — PERSONAL PERSPECTIVE
      ================================================= */}

      <section className="about-note" ref={perspectiveRef}>
        <motion.span
          className="about-note-ghost"
          style={{ x: reduce ? 0 : ghostX }}
          aria-hidden="true"
        >
          WHY
        </motion.span>

        <div className="about-note-content">
          <Reveal className="about-eyebrow2">
            A DIFFERENT PERSPECTIVE
            <span style={{ color: 'var(--red)' }}>/ 03</span>
          </Reveal>

          <h2 className="about-note-heading">
            <MaskLines
              lines={[
                'I LIKE TO',
                <>
                  KNOW <span className="about-red">HOW</span>
                </>,
                'THINGS WORK.',
              ]}
            />
          </h2>

          <div className="about-note-bottom">
            <Reveal as="p" className="about-note-description">
              I&apos;ve always found the process behind things interesting.
              Not just what something does, but why it works the way it does,
              how its parts connect, and what could make it better.
              <br />
              <br />
              That way of thinking naturally carries into how I approach
              software development. I&apos;m interested in the details,
              the problem-solving, and the process of making an idea work.
            </Reveal>

            <motion.div
              className="about-note-stamp"
              style={{ rotate: reduce ? -12 : stampRotate }}
              initial={reduce ? false : { opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
            >
              <span>Stay</span>
              <span>Curious</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =================================================
          04 — RIGHT NOW
      ================================================= */}

      <section className="about-section about-now">
        <div className="about-section-head">
          <div>
            <Reveal className="about-eyebrow2">
              CURRENTLY <span className="about-red">/ 04</span>
            </Reveal>

            <h2 className="about-heading" style={{ marginTop: 35 }}>
              <MaskLines
                lines={[
                  'STILL IN',
                  <>
                    THE <span className="about-red">MAKING.</span>
                  </>,
                ]}
              />
            </h2>
          </div>

          <Reveal as="p" className="about-side-note" delay={0.12}>
            Not a checklist. Just a snapshot of what keeps me interested and
            moving forward.
          </Reveal>
        </div>

        <div className="about-now-grid">
          {CURRENTLY.map((item, index) => (
            <Reveal
              key={item.number}
              className="about-now-group"
              delay={index * 0.08}
            >
              <div className="about-now-heading">
                <span className="about-now-number">{item.number}</span>
                <span className="about-now-title">{item.title}</span>
              </div>

              <p className="about-now-description">{item.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal className="about-now-footnote">
          <span className="about-red">NOTE TO SELF /</span>
          KEEP BUILDING. KEEP QUESTIONING. KEEP MOVING.
        </Reveal>
      </section>

      {/* =================================================
          CLOSING
      ================================================= */}

      <section className="about-closing" ref={closingRef}>
        <Reveal className="about-closing-top">
          <span>NOT THE FINISHED VERSION.</span>
          <span>JUST THE CURRENT ONE. ↘</span>
        </Reveal>

        <h2 className="about-closing-heading">
          <MaskLine style={{ x: reduce ? 0 : closeLeft }}>
            MORE TO
          </MaskLine>

          <MaskLine delay={0.12} style={{ x: reduce ? 0 : closeRight }}>
            COME<span className="about-closing-period">.</span>
          </MaskLine>
        </h2>

        <div className="about-closing-bottom">
          <Reveal as="p">
            This is where I&apos;m at right now. I&apos;m learning, building,
            and figuring out what I can make next.
          </Reveal>

          <Reveal delay={0.12}>
            <Magnetic>
              <Link to="/contact" className="about-closing-link">
                LET&apos;S CONNECT
                <i className="bi bi-arrow-up-right"></i>
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export default About;