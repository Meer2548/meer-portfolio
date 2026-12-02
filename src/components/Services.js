import React, {
  useRef,
  useState,
  useEffect,
  useLayoutEffect,
} from "react";
import { Link } from "react-router-dom";

import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";

import "./Services.css";

const EASE = [0.2, 0.7, 0.2, 1];

const SERVICES = [
  {
    number: "01",
    name: "Frontend Development",
    text: "Clean, modern interfaces built with attention to layout, typography, details, and usability. I bring designs to life with responsive layouts and interactive elements.",
    tags: ["HTML", "CSS", "JavaScript", "Bootstrap", "React"],
    label: "Discuss frontend development",
  },
  {
    number: "02",
    name: "Backend Development",
    text: "The logic behind the interface. I build server-side features, handle application data, and develop the functionality that helps websites run smoothly.",
    tags: ["PHP", "Laravel", "Databases", "Authentication"],
    label: "Discuss backend development",
  },
  {
    number: "03",
    name: "Full-Stack Development",
    text: "A complete web application, from the interface users interact with to the backend that powers it. I connect both sides into one cohesive experience.",
    tags: ["Frontend", "Backend", "Database", "Web Applications"],
    label: "Discuss full-stack development",
  },
  {
    number: "04",
    name: "Responsive Web Design",
    text: "Websites designed to look right and feel natural on desktop, tablet, and mobile. No awkward layouts, broken spacing, or unnecessary clutter.",
    tags: ["Mobile-First", "Bootstrap", "Layouts", "Cross-Device"],
    label: "Discuss responsive web design",
  },
  {
    number: "05",
    name: "UI & Web Animations",
    text: "Thoughtful motion, hover effects, scroll reveals, and micro-interactions that make a website feel alive without getting in the user's way.",
    tags: ["CSS Animation", "GSAP", "Interactions", "Motion"],
    label: "Discuss UI and web animations",
  },
  {
    number: "06",
    name: "Website Improvements",
    text: "Refining an existing website through layout fixes, responsive adjustments, cleaner code, usability improvements, and visual polish.",
    tags: ["Bug Fixes", "Optimization", "UI Refinement", "Maintenance"],
    label: "Discuss website improvements",
  },
];

const PROCESS = [
  {
    number: "STEP / 01",
    title: "Understand",
    text: "We discuss your idea, goals, requirements, and what the final website needs to achieve.",
  },
  {
    number: "STEP / 02",
    title: "Plan",
    text: "I map out the structure, functionality, and visual direction before building begins.",
  },
  {
    number: "STEP / 03",
    title: "Build",
    text: "I develop the website, refine its details, and make sure the different parts work together.",
  },
  {
    number: "STEP / 04",
    title: "Refine",
    text: "We review the result, fix issues, and polish the experience across different screen sizes.",
  },
];

const VALUES = [
  {
    icon: "bi-phone",
    title: "Responsive by design",
    text: "Layouts that adapt to different screens, not just shrink to fit.",
  },
  {
    icon: "bi-brush",
    title: "Attention to detail",
    text: "Consistent spacing, clear hierarchy, thoughtful motion, and polished interfaces.",
  },
  {
    icon: "bi-code-slash",
    title: "Function meets form",
    text: "Visual design backed by useful functionality and maintainable code.",
  },
  {
    icon: "bi-chat-dots",
    title: "Clear communication",
    text: "A straightforward process, clear expectations, and room for feedback.",
  },
];

const STACK_LAYERS = ["DATA", "LOGIC", "API", "UI"];

/* ---------- small helpers ---------- */

const clamp01 = (n) => Math.min(1, Math.max(0, n));

/* smooth start + smooth stop */
const smooth = (t) => t * t * (3 - 2 * t);

/* progress (0..1) of a scroll value between two pixel points */
const seg = (px, a, b) => clamp01((px - a) / Math.max(b - a, 0.0001));

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* REVEAL ANIMATION
   Normally plays when scrolled into view.
   Pass `when` (true/false) to play on a signal instead
   (used by the hero, so it waits for the fonts). */

function Reveal({
  as = "div",
  delay = 0,
  x = 0,
  y = 40,
  when,
  className,
  style,
  children,
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];

  const hidden = { opacity: 0, x, y };
  const shown = { opacity: 1, x: 0, y: 0 };

  const trigger =
    when !== undefined
      ? { animate: reduce || when ? shown : hidden }
      : {
          whileInView: shown,
          viewport: { once: true, amount: 0.2 },
        };

  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? false : hidden}
      {...trigger}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

/* MASKED HEADING ANIMATION */

function MaskLine({ children, delay = 0 }) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      className="sv-mask"
      initial={reduce ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
    >
      <motion.span
        className="sv-mask-inner"
        variants={{
          hidden: { y: "115%" },
          visible: {
            y: "0%",
            transition: { duration: 1, delay, ease: EASE },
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
      {lines.map((line, i) => (
        <MaskLine key={i} delay={delay + i * 0.12}>
          {line}
        </MaskLine>
      ))}
    </>
  );
}

/* HERO LETTER ANIMATION (starts when `play` becomes true) */

function HeroChars({ text, delay = 0, play }) {
  const reduce = useReducedMotion();

  const hidden = { y: "105%", rotateX: -75, opacity: 0 };
  const shown = { y: "0%", rotateX: 0, opacity: 1 };

  return (
    <span className="hero-word" aria-hidden="true">
      {text.split("").map((char, i) => (
        <motion.span
          key={i}
          className="hero-char"
          style={{
            transformPerspective: 700,
            transformOrigin: "50% 100%",
          }}
          initial={reduce ? false : hidden}
          animate={reduce || play ? shown : hidden}
          transition={{
            duration: 0.95,
            delay: delay + i * 0.04,
            ease: EASE,
          }}
        >
          {char}
        </motion.span>
      ))}
    </span>
  );
}

/* HERO TITLE */

function HeroTitle({ play }) {
  return (
    <h1
      className="hero-title display-text"
      aria-label="Let's build something good."
    >
      <span className="title-line">
        <span className="hero-mask">
          <HeroChars text="LET'S" delay={0.1} play={play} />
        </span>
      </span>

      <span className="title-second">
        <span className="hero-mask">
          <HeroChars text="BUILD" delay={0.3} play={play} />
        </span>
      </span>

      <span className="title-line">
        <span className="hero-mask">
          <HeroChars text="SOMETHING" delay={0.5} play={play} />{" "}
          <span className="red">
            <HeroChars text="GOOD." delay={0.86} play={play} />
          </span>
        </span>
      </span>
    </h1>
  );
}

/* 3D RISE ANIMATION */

function Rise3D({ className, delay = 0, children }) {
  const reduce = useReducedMotion();

  return (
    <motion.article
      className={className}
      style={{
        transformPerspective: 900,
        transformOrigin: "50% 100%",
      }}
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: 60,
              rotateX: 38,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        rotateX: 0,
      }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1, delay, ease: EASE }}
    >
      {children}
    </motion.article>
  );
}

/* MAGNETIC BUTTON */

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

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();

    x.set((e.clientX - (r.left + r.width / 2)) * 0.35);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className="sv-magnetic"
      style={{ x, y }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

/* SERVICE STACK */

function ServiceRow({ service, index, total, progress }) {
  const reduce = useReducedMotion();

  const scale = useTransform(
    progress,
    [index / total, 1],
    [1, 1 - (total - 1 - index) * 0.035]
  );

  return (
    <div
      className="service-item"
      style={
        reduce
          ? { position: "relative", top: 0 }
          : { top: `${110 + index * 14}px` }
      }
    >
      <motion.div
        className="service-stack"
        style={reduce ? undefined : { scale }}
      >
        <article className="service-card">
          <span className="service-number">{service.number}</span>

          <div>
            <h3 className="service-name">{service.name}</h3>
            <p className="service-description">{service.text}</p>

            <div className="service-tags">
              {service.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>

          <Link
            to="/contact"
            className="service-arrow"
            aria-label={service.label}
          >
            <i className="bi bi-arrow-up-right"></i>
          </Link>
        </article>
      </motion.div>
    </div>
  );
}

/* 3D LAYER STACK — original size and spread */

function StackLayer({ index, total, spread, label }) {
  const z = useTransform(spread, [0, 1], [index * 4, index * 62]);
  const isTop = index === total - 1;

  return (
    <motion.div className={`sv-layer ${isTop ? "top" : ""}`} style={{ z }}>
      <span>{label}</span>
    </motion.div>
  );
}

/*
  progress = pinned-section progress (smoothed)
  cfgRef   = live scroll timings (spreadStart / spreadEnd / rotStart in px)
*/

function LayerStack({ progress, cfgRef }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const ownSpread = useTransform(scrollYProgress, [0.15, 0.5], [0, 1]);
  const ownRotate = useTransform(scrollYProgress, [0, 1], [-80, 5]);

  const source = progress || scrollYProgress;

  const pinnedSpread = useTransform(source, (p) => {
    const c = cfgRef.current;
    if (!c || !c.total) return 0;

    return smooth(
      seg(p * c.total, c.spreadStart, Math.max(c.spreadEnd, c.spreadStart + 1))
    );
  });

  const pinnedRotate = useTransform(source, (p) => {
    const c = cfgRef.current;
    if (!c || !c.total) return -80;

    const t = seg(p * c.total, c.rotStart, Math.max(c.spreadEnd, c.rotStart + 1));

    return -80 + 85 * smooth(t);
  });

  const staticSpread = useMotionValue(1);

  const spread = reduce ? staticSpread : progress ? pinnedSpread : ownSpread;
  const rotateZ = progress ? pinnedRotate : ownRotate;

  return (
    <div className="sv-stack-scene" ref={ref} aria-hidden="true">
      <motion.div
        className="sv-stack"
        style={{
          rotateX: 58,
          rotateZ: reduce ? -35 : rotateZ,
        }}
      >
        {STACK_LAYERS.map((label, i) => (
          <StackLayer
            key={label}
            index={i}
            total={STACK_LAYERS.length}
            spread={spread}
            label={label}
          />
        ))}
      </motion.div>
    </div>
  );
}

/* SERVICES PAGE */

function Services() {
  const reduce = useReducedMotion();

  /* pinned scroll works on ALL screen sizes */
  const horizontal = !reduce;

  const heroRef = useRef(null);
  const servicesRef = useRef(null);
  const listRef = useRef(null);
  const hRef = useRef(null);
  const stickyRef = useRef(null);
  const processPanelRef = useRef(null);
  const valuePanelRef = useRef(null);
  const ctaRef = useRef(null);

  /* ---------- HERO: wait for the fonts, then play everything together ---------- */

  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load('100px "Anton"'),
          document.fonts.load('12px "Space Mono"'),
          document.fonts.load('16px "Inter"'),
          document.fonts.ready,
        ]).catch(() => {})
      : Promise.resolve();

    const timeout = new Promise((resolve) => setTimeout(resolve, 2000));

    Promise.race([fonts, timeout]).then(() => {
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- measuring ----------
     vp      = width + the REAL height of the pinned box (100svh).
               Measuring the box itself (not window.innerHeight) keeps it
               stable when the phone address bar shows / hides.
     heights = real heights of the two panels. */

  const [vp, setVp] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: 0,
  }));

  const [heights, setHeights] = useState({ p1: 0, p2: 0 });

  useIso(() => {
    let alive = true;
    let raf = 0;

    const measureViewport = () => {
      const el = stickyRef.current;
      const h =
        horizontal && el ? el.offsetHeight : window.innerHeight;
      const w = window.innerWidth;

      setVp((prev) =>
        prev.h === 0 || prev.w !== w || Math.abs(prev.h - h) > 120
          ? { w, h }
          : prev
      );
    };

    const measurePanels = () => {
      const a = processPanelRef.current;
      const b = valuePanelRef.current;

      if (!a || !b) return;

      const p1 = a.offsetHeight;
      const p2 = b.offsetHeight;

      setHeights((prev) =>
        prev.p1 === p1 && prev.p2 === p2 ? prev : { p1, p2 }
      );
    };

    const measure = () => {
      if (!alive) return;
      measureViewport();
      measurePanels();
    };

    /* at most one measurement per frame while resizing */
    const schedule = () => {
      if (raf) return;

      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };

    /* the first measurement is synchronous (no flicker on load) */
    measure();

    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.addEventListener("load", schedule);

    let ro;

    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => alive && measurePanels());

      if (processPanelRef.current) ro.observe(processPanelRef.current);
      if (valuePanelRef.current) ro.observe(valuePanelRef.current);
    }

    /* web fonts change text height once they load */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.removeEventListener("load", schedule);
      if (ro) ro.disconnect();
    };
  }, [horizontal]);

  /* ---------- SCROLL BUDGET (px) ----------
     NO dead scroll: every pixel moves something, so the page never
     "feels finished" before the next section appears.

     s1  (top of 02)      -> no pause
     s2  scroll down through 02 (only if 02 is taller than the screen)
     s3  tiny pause so the last card finishes appearing
     s4  slide sideways 02 -> 03 (short)
     s5  (top of 03)      -> no pause
     s6  scroll down through 03 (only if 03 is taller than the screen)
     end short hold so the layer stack finishes opening                   */

  const { w: vw, h: vh } = vp;
  const small = vw < 992;

  const trim = (n) => (n < 4 ? 0 : n);

  const v1 = horizontal ? trim(heights.p1 - vh) : 0;
  const v2 = horizontal ? trim(heights.p2 - vh) : 0;

  /* on small screens content moves almost at finger speed */
  const slow = small ? 1.15 : 1;
  const d1 = v1 * slow;
  const d2 = v2 * slow;

  const pauseTop = 0;
  const pauseMid = small ? vh * 0.1 : 0;
  const slide = small
    ? Math.max(vh * 0.7, vw * 0.9)
    : Math.max(vw * 1.1, vh * 0.8);
  const pauseIn = 0;
  const hold = small ? vh * 0.2 : vh * 0.25;

  const s1 = pauseTop;
  const s2 = s1 + d1;
  const s3 = s2 + pauseMid;
  const s4 = s3 + slide;
  const s5 = s4 + pauseIn;
  const s6 = s5 + d2;
  const total = s6 + hold;

  /* layer stack timing */
  const spreadStart = v2 > 0 ? s5 + d2 * 0.4 : s4 - slide * 0.25;
  const spreadEnd = s6 + hold * 0.7;
  const rotStart = Math.max(s3, spreadStart - (spreadEnd - spreadStart) * 0.6);

  /* latest numbers for the scroll functions below
     (functions read this ref, so they never use stale values) */

  const cfg = useRef({});
  cfg.current = {
    total,
    v1,
    v2,
    s1,
    s2,
    s3,
    s4,
    s5,
    s6,
    slide,
    spreadStart,
    spreadEnd,
    rotStart,
  };

  /* ---------- scroll values ---------- */

  const { scrollYProgress: pageProgress } = useScroll();

  const progressX = useSpring(pageProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.5,
    restDelta: 0.0005,
  });

  /* HERO — falling wall (smooth curves, softer spring) */

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroSmooth = useSpring(heroProgress, {
    stiffness: 100,
    damping: 26,
    mass: 0.5,
    restDelta: 0.0005,
  });

  const heroEase = (p) => {
    const t = clamp01(p);
    const sine = (1 - Math.cos(Math.PI * t)) / 2;
    return t * 0.35 + sine * 0.65;
  };

  const heroWallRotate = useTransform(heroSmooth, (p) => 88 * heroEase(p));

  const heroWallY = useTransform(heroSmooth, (p) => {
    const e = heroEase(p);
    return -75 * e * e;
  });

  const heroWallOpacity = useTransform(heroSmooth, (p) => {
    const o = clamp01((p - 0.1) / 0.9);
    return 1 - smooth(o);
  });

  /* FLOATING "EXPLORE MY SERVICES" BUTTON (desktop)
     It lives OUTSIDE the falling hero, so it stays clickable while the
     hero falls back. It fades out as the services section arrives. */

  const { scrollYProgress: fabProgress } = useScroll({
    target: servicesRef,
    offset: ["start 0.6", "start 0.15"],
  });

  const fabOpacity = useTransform(fabProgress, [0, 1], [1, 0]);

  const fabEvents = useTransform(fabProgress, (p) =>
    p > 0.9 ? "none" : "auto"
  );

  /* SERVICE STACKING */

  const { scrollYProgress: stackProgress } = useScroll({
    target: listRef,
    offset: ["start start", "end end"],
  });

  /* PINNED SECTION PROGRESS (smoothed for a buttery feel) */

  const { scrollYProgress: hProgress } = useScroll({
    target: hRef,
    offset: ["start start", "end end"],
  });

  const hSmooth = useSpring(hProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.5,
    restDelta: 0.0001,
  });

  /* sideways slide (eased) */

  const trackX = useTransform(hSmooth, (p) => {
    const c = cfg.current;
    return `${-50 * smooth(seg(p * c.total, c.s3, c.s4))}%`;
  });

  const ghostX = useTransform(hSmooth, (p) => {
    const c = cfg.current;
    return `${12 - 34 * smooth(seg(p * c.total, c.s3, c.s4))}%`;
  });

  /* each panel scrolls vertically on its own:
     02 moves while you read 02, and STAYS there while sliding.
     03 starts at its top and moves while you read 03. */

  const y1 = useTransform(hSmooth, (p) => {
    const c = cfg.current;
    return -c.v1 * seg(p * c.total, c.s1, c.s2);
  });

  const y2 = useTransform(hSmooth, (p) => {
    const c = cfg.current;
    return -c.v2 * seg(p * c.total, c.s5, c.s6);
  });

  const processLine = useTransform(hSmooth, (p) => {
    const c = cfg.current;
    const end = c.v1 > 0 ? c.s1 + (c.s2 - c.s1) * 0.85 : c.s3 + c.slide * 0.5;
    return seg(p * c.total, 0, end);
  });

  /* CTA animation */

  const { scrollYProgress: ctaProgress } = useScroll({
    target: ctaRef,
    offset: ["start end", "start 0.45"],
  });

  const ctaScale = useTransform(ctaProgress, [0, 1], [0.88, 1]);
  const ctaOpacity = useTransform(ctaProgress, [0, 0.6], [0, 1]);

  /* smooth scroll for the "explore" buttons */

  const goServices = (e) => {
    e.preventDefault();

    const el = document.getElementById("services");

    if (el) {
      el.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <main className="services-page">
      <motion.div className="sv-progress" style={{ scaleX: progressX }} />

      {/* FLOATING EXPLORE BUTTON — desktop only (CSS hides it on small screens) */}

      <motion.div
        className="scroll-fab-wrap"
        style={{ opacity: fabOpacity, pointerEvents: fabEvents }}
      >
        <a
          href="#services"
          className="scroll-note scroll-fab"
          onClick={goServices}
        >
          EXPLORE MY SERVICES
          <i className="bi bi-arrow-down"></i>
        </a>
      </motion.div>

      {/* HERO — FALLING WALL */}

      <motion.section
        className="services-hero"
        ref={heroRef}
        style={
          reduce
            ? undefined
            : {
                rotateX: heroWallRotate,
                y: heroWallY,
                opacity: heroWallOpacity,
                transformPerspective: 1400,
                transformOrigin: "50% 100%",
              }
        }
      >
        <div className="container-wide">
          <div className="hero-topline">
            <Reveal className="eyebrow" when={ready}>
              What I can do for you
            </Reveal>

            <Reveal className="section-label" delay={0.1} when={ready}>
              Services / 2026
            </Reveal>
          </div>

          <HeroTitle play={ready} />

          <Reveal className="hero-bottom" delay={0.25} when={ready}>
            <p className="hero-description">
              I turn ideas into{" "}
              <strong>
                functional, responsive, and visually engaging websites
              </strong>{" "}
              — from the first interface to the logic that makes everything work.
            </p>

            {/* hidden on desktop (the floating button replaces it) */}
            <a
              href="#services"
              className="scroll-note scroll-note-hero"
              onClick={goServices}
            >
              EXPLORE MY SERVICES
              <i className="bi bi-arrow-down"></i>
            </a>
          </Reveal>
        </div>
      </motion.section>

      {/* SERVICES */}

      <section className="services-section" id="services" ref={servicesRef}>
        <div className="container-wide">
          <Reveal className="eyebrow">01 / The good stuff</Reveal>

          <div className="section-heading-row">
            <h2 className="section-heading display-text sv-heading">
              <MaskLines
                lines={[
                  "WHAT I",
                  <>
                    BRING <span className="red">.</span>
                  </>,
                ]}
              />
            </h2>

            <Reveal as="p" className="section-intro" delay={0.15}>
              Good websites need more than good looks. Here are the skills I bring together to build digital experiences that work.
            </Reveal>
          </div>

          <div className="service-list" ref={listRef}>
            {SERVICES.map((service, i) => (
              <ServiceRow
                key={service.number}
                service={service}
                index={i}
                total={SERVICES.length}
                progress={stackProgress}
              />
            ))}
          </div>
        </div>
      </section>

      {/* PINNED HORIZONTAL SECTION: 02 PROCESS → 03 VALUE */}

      <section
        className={`hscroll ${horizontal ? "is-horizontal" : ""}`}
        ref={hRef}
        style={horizontal ? { height: `${vh + total}px` } : undefined}
      >
        <div className="hscroll-sticky" ref={stickyRef}>
          <motion.div
            className="hscroll-track"
            style={horizontal ? { x: trackX } : undefined}
          >
            {/* 02 — PROCESS */}

            <motion.div
              className="hscroll-panel approach-section"
              ref={processPanelRef}
              style={horizontal ? { y: y1 } : undefined}
            >
              <motion.span
                className="sv-ghost"
                style={{ x: horizontal ? ghostX : 0 }}
                aria-hidden="true"
              >
                FLOW
              </motion.span>

              <div className="container-wide">
                <Reveal className="eyebrow">02 / How I work</Reveal>

                <div className="approach-top">
                  <h2 className="approach-title display-text sv-heading">
                    <MaskLines
                      lines={[
                        "LESS",
                        "GUESSING.",
                        <span className="hl">MORE DOING.</span>,
                      ]}
                    />
                  </h2>

                  <Reveal as="p" className="approach-note" delay={0.2}>
                    Every good project starts with a clear direction. I keep the process focused, collaborative, and practical — from the initial idea to the final details.
                  </Reveal>
                </div>

                <div className="process-grid">
                  {PROCESS.map((step, i) => (
                    <Rise3D
                      key={step.number}
                      className="process-card"
                      delay={i * 0.1}
                    >
                      <span className="process-number">{step.number}</span>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </Rise3D>
                  ))}

                  <motion.div
                    className="sv-process-line"
                    style={{ scaleX: horizontal ? processLine : 1 }}
                  />
                </div>
              </div>
            </motion.div>

            {/* 03 — VALUE (original size) */}

            <motion.div
              className="hscroll-panel value-section"
              ref={valuePanelRef}
              style={horizontal ? { y: y2 } : undefined}
            >
              <div className="container-wide">
                <div className="value-layout">
                  <div>
                    <Reveal className="eyebrow">03 / The details matter</Reveal>

                    <h2 className="value-title display-text sv-heading">
                      <MaskLines
                        lines={[
                          "BUILT",
                          "WITH",
                          <span className="red">PURPOSE.</span>,
                        ]}
                      />
                    </h2>

                    <Reveal as="p" className="value-copy" delay={0.15}>
                      My goal isn't to add more stuff to a website. It's to make every element earn its place — visually, functionally, and technically.
                    </Reveal>

                    <LayerStack
                      progress={horizontal ? hSmooth : undefined}
                      cfgRef={cfg}
                    />
                  </div>

                  <div className="value-list">
                    {VALUES.map((item, i) => (
                      <Reveal
                        key={item.title}
                        className="value-item"
                        x={60}
                        y={0}
                        delay={i * 0.1}
                      >
                        <span className="value-icon">
                          <i className={`bi ${item.icon}`}></i>
                        </span>

                        <div>
                          <h3>{item.title}</h3>
                          <p>{item.text}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}

      <section className="cta-section" id="services-contact" ref={ctaRef}>
        <div className="container-wide">
          <motion.div
            className="cta-box"
            style={
              reduce
                ? undefined
                : {
                    scale: ctaScale,
                    opacity: ctaOpacity,
                  }
            }
          >
            <div className="eyebrow">04 / Got something in mind?</div>

            <h2 className="cta-title display-text sv-heading">
              <MaskLines
                lines={[
                  "LET'S MAKE",
                  <>
                    IT <span className="cta-dark-word">HAPPEN.</span>
                  </>,
                ]}
              />
            </h2>

            <div className="cta-bottom">
              <Reveal as="p">
                Have a website idea, a project that needs work, or something you want to build from scratch? Let's talk about it.
              </Reveal>

              <Reveal delay={0.12}>
                <Magnetic>
                  <Link to="/contact" className="cta-button">
                    START A CONVERSATION
                    <i className="bi bi-arrow-up-right"></i>
                  </Link>
                </Magnetic>
              </Reveal>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

export default Services;