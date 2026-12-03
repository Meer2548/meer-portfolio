import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
  useReducedMotion,
} from "framer-motion";
import "./LandingPage.css";

gsap.registerPlugin(ScrollTrigger);

const EASE = [0.2, 0.7, 0.2, 1];

/* Root path (leading "/") so it works on every route.
   TIP: rename the file to something simple like /meer.png or /meer.webp
   (no spaces or commas), then update this line and the preload tag in index.html. */
const HERO_PHOTO =
  "/meer.webp";

/* =====================================
   DATA
===================================== */

const SERVICES = [
  ["FRONTEND", "DEVELOPMENT"],
  ["BACKEND", "DEVELOPMENT"],
  ["RESPONSIVE", "WEB DESIGN"],
  ["UI/UX", "DEVELOPMENT"],
  ["WEB", "APPLICATIONS"],
  ["FULL-STACK", "DEVELOPMENT"],
];

const SKILLS = [
  { icon: "bi-window", title: "Frontend", text: "HTML · CSS · JavaScript" },
  { icon: "bi-phone", title: "Responsive UI", text: "Bootstrap · Mobile-first design" },
  { icon: "bi-code-slash", title: "Backend", text: "PHP · Laravel · REST APIs" },
  { icon: "bi-database", title: "Data & Logic", text: "SQL · CRUD · Authentication" },
  { icon: "bi-braces", title: "React", text: "Components · State · Routing" },
  { icon: "bi-phone-fill", title: "Flutter", text: "Exploring mobile development" },
  { icon: "bi-magic", title: "Motion & UI", text: "GSAP · Scroll effects · Animations" },
  { icon: "bi-git", title: "Workflow", text: "Git · GitHub · VS Code" },
];

const PROJECTS = [
  {
    number: "PROJECT 001 / AI + CAREER",
    icon: "bi-compass",
    title: "Propello",
    text:
      "An AI-powered virtual career counsellor that helps students explore career paths, receive personalized guidance, and make informed career decisions through an interactive chatbot.",
    tags: ["LARAVEL", "REST API", "AI CHATBOT", "ADMIN DASHBOARD"],
  },
  {
    number: "PROJECT 002 / FITNESS",
    icon: "bi-lightning-charge",
    title: "Fitness Tracker",
    text:
      "A fitness management platform featuring personalized workout plans, exercise scheduling, user dashboards, and progress tracking to support a structured fitness journey.",
    tags: ["REACT", "JAVASCRIPT", "REST API", "DASHBOARD"],
  },
  {
    number: "PROJECT 003 / WEB DEVELOPMENT",
    icon: "bi-globe",
    title: "FunZone Theme Park",
    text:
      "A responsive theme park website designed to showcase attractions, experiences, and visitor information through an engaging interface and interactive web elements.",
    tags: ["HTML", "CSS", "BOOTSTRAP", "JAVASCRIPT"],
  },
  {
    number: "PROJECT 004 / LEGAL TECH",
    icon: "bi-briefcase",
    title: "Legal Connect",
    text:
      "A lawyer hiring platform that connects clients with legal professionals, allowing users to submit case details, request legal assistance, and manage interactions through dedicated dashboards.",
    tags: ["LARAVEL", "PHP", "MYSQL", "AUTHENTICATION"],
  },
];

const PROCESS = [
  {
    number: "01 / UNDERSTAND",
    title: "Start with the why.",
    text:
      "Understand the goal, the user, and the problem the product needs to solve before jumping into code.",
  },
  {
    number: "02 / CREATE",
    title: "Make it work.",
    text:
      "Turn the idea into a clear interface and connect the features that make the experience useful.",
  },
  {
    number: "03 / IMPROVE",
    title: "Polish the details.",
    text:
      "Test, debug, refine responsive behaviour, and keep learning from what can be improved.",
  },
];

const HEADING_TEXT = "see some more of me?";

const RING_WORDS = ["CURIOUS", "CRAFT", "GROWTH", "BUILD", "LEARN", "ITERATE"];

const TAGLINE_TEXT = "A Developer/Thinker/Maker with an edge.";

const FULL_NAME = "first name";

/* Shutter runs on every screen width; only very short screens (landscape phones) skip it */
const SHUTTER_QUERY = "(min-height: 561px)";

/* =====================================
   FRAMER MOTION HELPERS
===================================== */

/* Fade + rise when the element enters the viewport */
function Reveal({ as = "div", delay = 0, y = 40, className, style, children }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      style={style}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

/* One heading line that slides up out of a mask.
   The OUTER mask never moves, so that is what we watch for "in view". */
function MaskLine({ children, delay = 0, style }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className="mask"
      initial={reduce ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.5 }}
    >
      <motion.span
        className="mask-inner"
        style={style}
        variants={{
          hidden: { y: "115%" },
          visible: { y: "0%", transition: { duration: 1, delay, ease: EASE } },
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

/* Words light up one by one as you scroll */
function ScrollWord({ children, progress, range, className }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  return (
    <motion.span className={className} style={{ opacity }}>
      {children}
    </motion.span>
  );
}

function ScrollWords({ as: Tag = "p", text, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.55"],
  });
  const words = text.trim().split(/\s+/);

  return (
    <Tag className={className} ref={ref}>
      {words.map((w, i) => {
        const start = i / words.length;
        const end = Math.min(1, start + 2 / words.length);
        return (
          <React.Fragment key={i}>
            {reduce ? (
              <span>{w}</span>
            ) : (
              <ScrollWord progress={scrollYProgress} range={[start, end]}>
                {w}
              </ScrollWord>
            )}{" "}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}

/* Card: rises in on scroll, tilts in 3D toward the mouse, has a moving glare */
function TiltCard({ className = "", index = 0, children }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const spring = { stiffness: 170, damping: 17, mass: 0.5 };
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), spring);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), spring);

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    mx.set(px / r.width - 0.5);
    my.set(py / r.height - 0.5);
    e.currentTarget.style.setProperty("--mx", `${px}px`);
    e.currentTarget.style.setProperty("--my", `${py}px`);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.article
      className={`tilt-3d ${className}`}
      style={{
        rotateX: reduce ? 0 : rotateX,
        rotateY: reduce ? 0 : rotateY,
        transformPerspective: 1000,
        transformStyle: "preserve-3d",
      }}
      initial={reduce ? false : { opacity: 0, y: 60, scale: 0.95 }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.9, delay: (index % 4) * 0.08, ease: EASE },
      }}
      whileHover={reduce ? undefined : { y: -6, transition: { duration: 0.25 } }}
      viewport={{ once: true, amount: 0.2 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </motion.article>
  );
}

/* Button that gently follows the cursor */
function Magnetic({ children }) {
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 15, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 15, mass: 0.4 });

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
      className="magnetic"
      style={{ x, y }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      {children}
    </motion.div>
  );
}

/* 3D ring of words that rotates as you scroll */
function ScrollRing() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rotateY = useTransform(scrollYProgress, [0, 1], [0, 360]);

  return (
    <div className="ring-scene" ref={ref} aria-hidden="true">
      <motion.div
        className="ring"
        style={{ rotateX: -14, rotateY: reduce ? 0 : rotateY }}
      >
        {RING_WORDS.map((word, i) => (
          <span
            key={word}
            className="ring-word"
            style={{
              transform: `translate(-50%, -50%) rotateY(${(i * 360) / RING_WORDS.length
                }deg) translateZ(var(--r))`,
            }}
          >
            {word}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* keeps a number looping between min and max */
const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

const TAPE_WORDS = ["CURIOUS", "CRAFT", "GROWTH", "BUILD", "LEARN"];

/* Auto-scrolling track. Page scroll speeds it up and flips its direction.
   It pauses completely while it is off screen. */
function TapeTrack({ speed, children }) {
  const reduce = useReducedMotion();
  const trackRef = useRef(null);
  const visible = useRef(true);
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], {
    clamp: false,
  });
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(1);

  useEffect(() => {
    const el = trackRef.current && trackRef.current.parentElement;
    if (!el || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
    });

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduce || !visible.current) return;
    const vf = velocityFactor.get();
    if (vf < 0) dir.current = -1; // scrolling up -> reverse
    else if (vf > 0) dir.current = 1; // scrolling down -> normal
    let moveBy = dir.current * speed * (delta / 1000);
    moveBy += dir.current * moveBy * vf; // faster while scrolling
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <motion.div className="tape-track" ref={trackRef} style={{ x }}>
      {children}
    </motion.div>
  );
}

function TapeBand({ speed, className }) {
  return (
    <div className={`tape ${className}`}>
      <TapeTrack speed={speed}>
        {[0, 1].map((copy) => (
          <div className="tape-set" key={copy}>
            {Array.from({ length: 4 }).flatMap((_, r) =>
              TAPE_WORDS.flatMap((word, i) => [
                <span key={`w${r}-${i}`}>{word}</span>,
                <i key={`s${r}-${i}`} className="tape-sep" />,
              ])
            )}
          </div>
        ))}
      </TapeTrack>
    </div>
  );
}

/* Two crossed bands of sealing tape */
function Marquee() {
  return (
    <section className="mq" aria-hidden="true">
      <TapeBand className="tape-a" speed={-2} />
      <TapeBand className="tape-b" speed={2} />
    </section>
  );
}

/* =====================================
   HERO ANIMATION PIECES
===================================== */

/* Big hero word: an outlined version sits underneath, and a solid red copy
   fills it from the bottom up (clip-path), like worksruthi.com.
   `play` = true runs the fill, false resets it instantly. */
function FillWord({ className, style, text, delay = 0, play, reduce }) {
  const HIDDEN = "inset(110% -5% -10% -5%)";
  const SHOWN = "inset(-10% -5% -10% -5%)";
  const on = play || reduce;

  return (
    <motion.div className={className} style={style} aria-hidden="true">
      {/* outline (always visible) */}
      <span
        style={{
          color: "transparent",
          WebkitTextStroke: "1.5px var(--red)",
        }}
      >
        {text}
      </span>

      {/* solid fill (rises from the bottom) */}
      <motion.span
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          color: "var(--red)",
          whiteSpace: "nowrap",
        }}
        initial={reduce ? { clipPath: SHOWN } : { clipPath: HIDDEN }}
        animate={{ clipPath: on ? SHOWN : HIDDEN }}
        transition={
          on && !reduce
            ? { duration: 1.2, delay, ease: EASE }
            : { duration: 0 }
        }
      >
        {text}
      </motion.span>
    </motion.div>
  );
}

/* Tagline that types itself with a cursor, then the cursor disappears.
   The full text is rendered invisibly first so the layout never jumps. */
function TypingTagline({
  text,
  play,
  reduce,
  startDelay = 1500,
  speed = 45,
}) {
  const [count, setCount] = useState(0);
  const [caret, setCaret] = useState(false);

  useEffect(() => {
    if (reduce) {
      setCount(text.length);
      setCaret(false);
      return;
    }

    if (!play) {
      setCount(0);
      setCaret(false);
      return;
    }

    let timer;
    let i = 0;

    const type = () => {
      i++;
      setCount(i);

      if (i < text.length) {
        timer = setTimeout(type, speed);
      } else {
        /* finished typing: cursor stays a moment, then disappears */
        timer = setTimeout(() => setCaret(false), 800);
      }
    };

    timer = setTimeout(() => {
      setCaret(true);
      timer = setTimeout(type, speed);
    }, startDelay);

    return () => clearTimeout(timer);
  }, [play, reduce, text, speed, startDelay]);

  return (
    <span style={{ position: "relative", display: "block" }}>
      {/* invisible full text reserves the space */}
      <span aria-hidden="true" style={{ visibility: "hidden" }}>
        {text}
      </span>

      {/* visible typed text on top */}
      <span
        aria-label={text}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
        }}
      >
        <span aria-hidden="true">{text.slice(0, count)}</span>
        {caret && <span className="caret" aria-hidden="true"></span>}
      </span>
    </span>
  );
}

/* =====================================
   TYPING ANIMATION (own component so only it re-renders)
   Pauses while the hero is off screen.
===================================== */

function TypedName({ active }) {
  const [text, setText] = useState(FULL_NAME);
  const state = useRef({ i: FULL_NAME.length, deleting: true });

  useEffect(() => {
    if (!active) return;

    let timer;

    function tick() {
      const s = state.current;

      setText(FULL_NAME.slice(0, s.i));

      if (s.deleting) {
        s.i--;
      } else {
        s.i++;
      }

      let delay = s.deleting ? 90 : 130;

      if (s.i < 0) {
        s.deleting = false;
        s.i = 0;
        delay = 600;
      }

      if (s.i > FULL_NAME.length) {
        s.deleting = true;
        s.i = FULL_NAME.length;
        delay = 2200;
      }

      timer = setTimeout(tick, delay);
    }

    timer = setTimeout(tick, 2200);

    return () => clearTimeout(timer);
  }, [active]);

  return (
    <>
      <span>{text}</span>
      <span className="caret"></span>
    </>
  );
}

/* =====================================
   LANDING PAGE
===================================== */

function LandingPage() {
  const rootRef = useRef(null);
  const headingRef = useRef(null);
  const sruthiSectionRef = useRef(null);
  const sruthiLeftRef = useRef(null);
  const sruthiRightRef = useRef(null);
  const sruthiServicesRef = useRef(null);

  const heroRef = useRef(null);
  const projectsRef = useRef(null);
  const shutterRef = useRef(null);
  const contactRef = useRef(null);
  const reduce = useReducedMotion();

  /* -------------------------------------
     HERO: LOAD EVERYTHING FIRST, THEN PLAY
     The photo is decoded and the fonts are loaded before the intro
     starts, so nothing pops in late. (3s safety timeout.)
  ------------------------------------- */
  const [assetsReady, setAssetsReady] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const img = new Image();
    img.decoding = "async";
    img.src = HERO_PHOTO;

    const imageDone = (
      img.decode
        ? img.decode()
        : new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
          })
    ).catch(() => {});

    const fontsDone = document.fonts
      ? Promise.all([
          document.fonts.load('100px "Anton"'),
          document.fonts.load('16px "Space Mono"'),
          document.fonts.ready,
        ]).catch(() => {})
      : Promise.resolve();

    const timeout = new Promise((resolve) => setTimeout(resolve, 3000));

    Promise.race([Promise.all([imageDone, fontsDone]), timeout]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  /* Resets when the hero fully leaves the screen, plays again when you
     scroll back up. (IntersectionObserver: costs nothing while scrolling.) */
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const heroPlay = assetsReady && heroVisible;

  /* Shutter only on big screens + when motion is allowed */
  const [shutterScreen, setShutterScreen] = useState(() =>
    typeof window === "undefined"
      ? true
      : window.matchMedia(SHUTTER_QUERY).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(SHUTTER_QUERY);
    const onChange = () => setShutterScreen(mq.matches);
    onChange();

    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  const shutterEnabled = shutterScreen && !reduce;

  /* -------------------------------------
     FRAMER: page progress bar
  ------------------------------------- */
  const { scrollYProgress: pageProgress } = useScroll();
  const progressX = useSpring(pageProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  /* -------------------------------------
     FRAMER: SIMPLE HERO TEXT MOVEMENT
  ------------------------------------- */
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const helloX = useTransform(heroProgress, [0, 1], [0, -220]);
  const meetX = useTransform(heroProgress, [0, 1], [0, -220]);
  const nameX = useTransform(heroProgress, [0, 1], [0, 220]);

  /* -------------------------------------
     FRAMER: projects ghost text, contact lines
  ------------------------------------- */
  const { scrollYProgress: projectsProgress } = useScroll({
    target: projectsRef,
    offset: ["start end", "end start"],
  });
  const ghostX = useTransform(projectsProgress, [0, 1], ["15%", "-25%"]);

  const { scrollYProgress: contactProgress } = useScroll({
    target: contactRef,
    offset: ["start end", "end end"],
  });
  const cLeft = useTransform(contactProgress, [0, 0.6], ["-12%", "0%"]);
  const cRight = useTransform(contactProgress, [0, 0.6], ["12%", "0%"]);

  /* -------------------------------------
     FRAMER: SHUTTER (opens from the center to all four sides)
  ------------------------------------- */
  const { scrollYProgress: shutterProgress } = useScroll({
    target: shutterRef,
    offset: ["start start", "end end"],
  });

  /* hole opens between 4% and 70% of the pinned scroll, then holds */
  const shutterOpen = useTransform(shutterProgress, [0.04, 0.7], [0, 1]);
  const shutterSmooth = useSpring(shutterOpen, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.0005,
  });

  /* dark cover with a rectangular hole that grows from the center */
  const shutterClip = useTransform(shutterSmooth, (v) => {
    const h = Math.min(1, Math.max(0, v));

    /* Fully closed: plain solid cover, no hole, so no stray pixel can leak */
    if (h < 0.01) {
      return "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
    }

    const a = `${(50 - 50 * h).toFixed(3)}%`;
    const b = `${(50 + 50 * h).toFixed(3)}%`;
    return `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${a} ${a}, ${b} ${a}, ${b} ${b}, ${a} ${b}, ${a} ${a})`;
  });

  /* content behind settles from slightly zoomed-in */
  const contentScale = useTransform(shutterSmooth, [0, 1], [1.1, 1]);

  /* process line draws as the shutter finishes opening */
  const lineScale = useTransform(shutterSmooth, [0.35, 1], [0, 1]);

  /* -------------------------------------
     ANIMATION 1: HEADING LETTERS MOVE TO CENTER (GSAP)
  ------------------------------------- */
  useEffect(() => {
    const ctx = gsap.context(() => {
      const letters = headingRef.current.querySelectorAll(".letter");

      gsap.fromTo(
        letters,
        {
          x: (index, target) => Number(target.dataset.distance) * 100,
          rotationX: (index, target) => Number(target.dataset.distance) * 50,
          force3D: true,
        },
        {
          x: 0,
          rotationX: 0,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: "#section-one",
            start: "top bottom",
            end: "center center",
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  /* -------------------------------------
     ANIMATION 2: PINNED SERVICES SCROLL
     Layout is measured once (and again on resize), not every frame.
     DOM is only written when a value actually changed.
  ------------------------------------- */
   /* -------------------------------------
     ANIMATION 2: PINNED SERVICES SCROLL
     Layout is measured once (and again on resize), not every frame.
     DOM is only written when a value actually changed.
  ------------------------------------- */
  useEffect(() => {
    const section = sruthiSectionRef.current;
    const rightPanel = sruthiRightRef.current;
    const services = sruthiServicesRef.current;
    const leftContent = sruthiLeftRef.current;

    if (!section || !rightPanel || !services || !leftContent) return;

    const sticky = section.querySelector(".sruthi-sticky");
    const items = Array.from(services.querySelectorAll(".sruthi-service"));

    if (!sticky || !items.length) return;

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

    /* Reveal the right panel shortly after entering */
    const revealStart = 0.025;
    const revealEnd = 0.13;

    let destroyed = false;
    let ticking = false;
    let measuring = false;
    let m = null;

    let lastVisible = null;
    let lastOpacity = "";
    let lastTransform = "";
    let lastActive = -1;

    /* the panel has a small CSS "rise" transform; ignore it when measuring */
    function translateYOf(el) {
      const t = window.getComputedStyle(el).transform;
      if (!t || t === "none") return 0;

      try {
        return new DOMMatrixReadOnly(t).m42;
      } catch (error) {
        return 0;
      }
    }

    function measure() {
      measuring = false;

      const panelHeight = rightPanel.clientHeight;
      const isDesktop = window.innerWidth >= 768;

      const firstCenter = items[0].offsetTop + items[0].offsetHeight / 2;
      const lastItem = items[items.length - 1];
      const lastCenter = lastItem.offsetTop + lastItem.offsetHeight / 2;

      let focalY;
      let startTranslate;
      let endTranslate;

      if (isDesktop) {
        const leftRect = leftContent.getBoundingClientRect();
        const panelRect = rightPanel.getBoundingClientRect();
        const panelTop = panelRect.top - translateYOf(rightPanel);

        focalY = leftRect.top + leftRect.height / 2 - panelTop;

        startTranslate = panelHeight + 40 - firstCenter;
        endTranslate = focalY - lastCenter;
      } else {
        focalY = panelHeight * 0.43;

        startTranslate = focalY - firstCenter;
        endTranslate = focalY - lastCenter;
      }

      /* Phones: the sticky box is pinned BELOW the navbar (its "top" is
         not 0), so the pin starts earlier and ends earlier than
         "section height - window height". Desktop keeps the old values. */
      const pinTop = isDesktop
        ? 0
        : parseFloat(window.getComputedStyle(sticky).top) || 0;

      const pinSpan = isDesktop
        ? section.offsetHeight - window.innerHeight
        : section.offsetHeight - sticky.offsetHeight;

      m = {
        pinTop,
        scrollDistance: pinSpan,
        panelHeight,
        focalY,
        startTranslate,
        endTranslate,
        /* phones use the true centre of each word, so the word that sits on
           the focus line is the sharp one. (Desktop keeps its old value.) */
        centers: items.map(
          (item) => item.offsetTop + item.offsetHeight / (isDesktop ? 10 : 2)
        ),
      };

      lastActive = -1;
    }

    function update() {
      ticking = false;

      if (destroyed || !m || m.scrollDistance <= 0) return;

      const progress = clamp(
        (-section.getBoundingClientRect().top + m.pinTop) / m.scrollDistance,
        0,
        1
      );

      const visible = progress > revealStart;

      if (visible !== lastVisible) {
        lastVisible = visible;
        rightPanel.classList.toggle("is-visible", visible);
      }

      const revealProgress = clamp(
        (progress - revealStart) / (revealEnd - revealStart),
        0,
        1
      );

      const opacity = revealProgress.toFixed(3);

      if (opacity !== lastOpacity) {
        lastOpacity = opacity;
        rightPanel.style.opacity = opacity;
      }

      if (m.panelHeight <= 0) return;

      const travelProgress = clamp(
        (progress - revealStart) / (1 - revealStart),
        0,
        1
      );

      const translateY =
        m.startTranslate + (m.endTranslate - m.startTranslate) * travelProgress;

      const transform = `translate3d(0, ${translateY}px, 0)`;

      if (transform !== lastTransform) {
        lastTransform = transform;
        services.style.transform = transform;
      }

      /* Find the service closest to the focal point */
      let activeIndex = 0;
      let smallestDistance = Infinity;

      for (let i = 0; i < m.centers.length; i++) {
        const distance = Math.abs(m.centers[i] + translateY - m.focalY);

        if (distance < smallestDistance) {
          smallestDistance = distance;
          activeIndex = i;
        }
      }

      /* Progressive blur, only rewritten when the active item changes */
      if (activeIndex !== lastActive) {
        lastActive = activeIndex;

        items.forEach((item, index) => {
          item.classList.remove(
            "is-active",
            "is-below-1",
            "is-below-2",
            "is-below-3",
            "is-below-4"
          );

          if (index <= activeIndex) {
            item.classList.add("is-active");
          } else {
            const blurLevel = Math.min(index - activeIndex, 4);
            item.classList.add(`is-below-${blurLevel}`);
          }
        });
      }
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    function requestMeasure() {
      if (measuring) return;
      measuring = true;

      window.requestAnimationFrame(() => {
        if (destroyed) return;
        measure();
        update();
      });
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestMeasure);
    window.addEventListener("load", requestMeasure);

    let observer = null;

    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(requestMeasure);
      observer.observe(rightPanel);
      observer.observe(services);
      observer.observe(leftContent);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(requestMeasure);
    }

    measure();
    update();

    return () => {
      destroyed = true;
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestMeasure);
      window.removeEventListener("load", requestMeasure);
      if (observer) observer.disconnect();
    };
  }, []);

  /* -------------------------------------
     REFRESH + KEEP SCROLL POSITION ON RESIZE
  ------------------------------------- */
  useEffect(() => {
    let cancelled = false;

    /* Stop ScrollTrigger from refreshing on resize by itself.
       We refresh manually below, after restoring the position. */
    ScrollTrigger.config({
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    /* In React the load event may already have fired */
    const initialRefresh = setTimeout(() => ScrollTrigger.refresh(), 100);

    /* Fonts change heights, so refresh once they are in */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    }

    const sectionIds = [
      "features",
      "section-one",
      "sruthiSection",
      "about",
      "skills",
      "projects",
      "approach",
      "contact",
    ];

    let anchor = null;
    let locked = false;
    let settleTimer = null;
    let captureRaf = 0;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;

    /* Remember the current section and how far through it we are */
    function capture() {
      if (locked) return; // ignore the browser's jump-to-top during resize

      let found = null;

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;

        const rect = el.getBoundingClientRect();

        if (rect.top <= window.innerHeight * 0.5) {
          found = {
            el,
            ratio: -rect.top / Math.max(rect.height, 1),
          };
        }
      });

      anchor = found;
    }

    /* once per frame instead of on every scroll event */
    function scheduleCapture() {
      if (captureRaf) return;

      captureRaf = requestAnimationFrame(() => {
        captureRaf = 0;
        capture();
      });
    }

    function restore() {
      if (!anchor) return;

      const rect = anchor.el.getBoundingClientRect();
      const targetY = window.scrollY + rect.top + anchor.ratio * rect.height;

      if (Math.abs(targetY - window.scrollY) > 1) {
        window.scrollTo({ top: targetY, behavior: "instant" });
      }
    }

    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;

      /* Phones fire "resize" when the address bar shows/hides while
         scrolling. Ignore those small height-only changes. */
      const heightOnly = w === lastW && Math.abs(h - lastH) < 160;
      const touch = window.matchMedia("(pointer: coarse)").matches;

      lastW = w;
      lastH = h;

      if (heightOnly && touch) return;

      const wasAtTop = window.scrollY <= 2;

      locked = true;

      if (wasAtTop) {
        anchor = null;
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        restore();
      }

      clearTimeout(settleTimer);

      settleTimer = setTimeout(() => {
        ScrollTrigger.refresh();

        if (wasAtTop) {
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          restore();
        }

        ScrollTrigger.update();

        locked = false;
        capture();
      }, 250);
    }

    window.addEventListener("scroll", scheduleCapture, { passive: true });
    window.addEventListener("resize", onResize);
    capture();

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      window.removeEventListener("scroll", scheduleCapture);
      window.removeEventListener("resize", onResize);
      if (captureRaf) cancelAnimationFrame(captureRaf);
      clearTimeout(initialRefresh);
      clearTimeout(settleTimer);
    };
  }, []);

  /* =====================================
     RENDER
  ===================================== */

  const headingChars = [...HEADING_TEXT];
  const centerIndex = Math.floor(headingChars.length / 2);

  const PHOTO_HIDDEN = "inset(105% 0% 0% 0%)";
  const PHOTO_SHOWN = "inset(0% 0% 0% 0%)";
  const photoOn = heroPlay || reduce;

  return (
    <div ref={rootRef}>
      {/* SCROLL PROGRESS BAR */}
      <motion.div className="scroll-progress" style={{ scaleX: progressX }} />

      {/* =====================================
          SECTION 1: HERO
      ===================================== */}
      <section
        className={`hero${assetsReady ? " is-ready" : ""}`}
        id="features"
        ref={heroRef}
      >
        {/* the page's one real h1 (visually hidden) */}
       <h1 className="hero-seo-title">
  Meer Muhammed — Web Developer in Karachi, Pakistan
</h1>

        <div className="stage">
          <FillWord
            className="big word-hello"
            style={{ x: reduce ? 0 : helloX }}
            text="Hello"
            delay={0.1}
            play={heroPlay}
            reduce={reduce}
          />

          <FillWord
            className="big word-meet"
            style={{ x: reduce ? 0 : meetX }}
            text="Meet"
            delay={0.3}
            play={heroPlay}
            reduce={reduce}
          />

          <motion.div
            className="hero-photo"
            style={{ y: 0, scale: 1 }}
          >
            <motion.img
              src={HERO_PHOTO}
              alt="Portrait of Meer Muhammed, web developer based in Karachi, Pakistan"
              loading="eager"
              decoding="async"
              draggable={false}
              initial={reduce ? { clipPath: PHOTO_SHOWN } : { clipPath: PHOTO_HIDDEN }}
              animate={{ clipPath: photoOn ? PHOTO_SHOWN : PHOTO_HIDDEN }}
              transition={
                photoOn && !reduce
                  ? { duration: 1.4, delay: 0.2, ease: EASE }
                  : { duration: 0 }
              }
            />
          </motion.div>

          <motion.div className="placeholder-text" style={{ y: 0 }}>
            {"{{ "}
            <TypedName active={heroPlay} />
            {"}}"}
          </motion.div>

          <motion.p className="tagline" style={{ y: 0 }}>
            <TypingTagline
              text={TAGLINE_TEXT}
              play={heroPlay}
              reduce={reduce}
              startDelay={1500}
              speed={45}
            />
          </motion.p>

          <FillWord
            className="big word-name"
            style={{ x: reduce ? 0 : nameX }}
            text="Muhammad"
            delay={0.5}
            play={heroPlay}
            reduce={reduce}
          />
        </div>
      </section>

      {/* =====================================
          SECTION 2: SEE SOME MORE OF ME
      ===================================== */}
      <section id="section-one" className="animation-section">
        <div className="container-fluid p-0">
          <h2
            id="animated-heading"
            className="letter-heading"
            ref={headingRef}
            aria-label={HEADING_TEXT}
          >
            {headingChars.map((character, index) => (
              <span
                key={index}
                className="letter"
                aria-hidden="true"
                data-distance={index - centerIndex}
                style={character === " " ? { width: "0.25em" } : undefined}
              >
                {character}
              </span>
            ))}
          </h2>
        </div>
      </section>

      {/* =====================================
          SECTION 3: PINNED SERVICES SCROLL
      ===================================== */}
      <section className="sruthi-section" id="sruthiSection" ref={sruthiSectionRef}>
        <div className="sruthi-sticky">
          <div className="sruthi-inner">
            <div className="sruthi-layout">
              {/* LEFT CONTENT */}
              <div className="sruthi-left" ref={sruthiLeftRef}>
                <h2 className="sruthi-title">I'M YOUR PERSON TO GET WORK DONE</h2>

                <p className="sruthi-description">
                  I've built websites from the ground up, turned ideas into interactive experiences, and brought projects
                  to life with code. From designing interfaces to developing full-stack applications, I enjoy solving
                  problems and exploring what's possible. If there's something I haven't done yet, I'll learn it, build it,
                  and make it work. I don't just write code. I create with purpose.
                </p>

                <Link to="/contact" className="sruthi-cta">
                   [ PUT ME TO WORK ]
                </Link>
              </div>

              {/* RIGHT SCROLLING WORDS */}
              <div className="sruthi-right" id="sruthiRight" ref={sruthiRightRef}>
                <div
                  className="sruthi-services"
                  id="sruthiServices"
                  ref={sruthiServicesRef}
                >
                  {SERVICES.map(([lineOne, lineTwo]) => (
                    <div className="sruthi-service" key={lineOne + lineTwo}>
                      {lineOne}
                      <br />
                      {lineTwo}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          SCROLL MARQUEE
      ===================================== */}
      <Marquee />

      {/* =====================================
          ABOUT
      ===================================== */}
      <section className="portfolio-section1" id="about">
        <Reveal className="eyebrow1">A LITTLE ABOUT ME / 02</Reveal>

        <h2 className="section-heading">
          <MaskLines
            lines={[
              "CURIOUS BY NATURE.",
              <span className="hl">ALWAYS IN PROGRESS.</span>,
            ]}
          />
        </h2>

        <div className="about-grid">
          <div>
            <ScrollWords
              className="about-copy"
              text="I'm Meer Muhammad, a web developer based in Karachi, Pakistan, and a Software Engineering student at Aptech. I enjoy building modern, responsive web applications using frontend and backend technologies. I'm passionate about bringing ideas to life through thoughtful design, clean code, and reliable functionality."
            />

            <Reveal as="p" className="about-copy">
              From planning a layout to connecting application features, I like
              understanding how the whole product works. Every project gives me
              an opportunity to learn something new, solve a problem, and make
              the next version better.
            </Reveal>

            <Reveal className="about-bottom">
              <span className="outline-pill">CREATIVE THINKING</span>
              <span className="outline-pill">PROBLEM SOLVING</span>
              <span className="outline-pill">CONTINUOUS LEARNING</span>
            </Reveal>
          </div>

          <div>
            <Reveal className="about-stat" delay={0.1}>
              <strong>01—∞</strong>
              LEARNING, BUILDING, IMPROVING.
              <br />
              ONE PROJECT AT A TIME.
            </Reveal>
            <ScrollRing />
          </div>
        </div>
      </section>

      {/* =====================================
          SKILLS
      ===================================== */}
      <section className="portfolio-section1 skills-section" id="skills">
        <Reveal className="eyebrow1">TOOLS I WORK WITH / 03</Reveal>

        <h2 className="section-heading">
          <MaskLines
            lines={["BUILT WITH", <span className="hl">CURIOSITY.</span>]}
          />
        </h2>

        <Reveal as="p" className="section-intro">
          The technologies and tools I'm practising to create useful,
          responsive, and functional digital experiences.
        </Reveal>

        <div className="skills-grid">
          {SKILLS.map((skill, i) => (
            <TiltCard key={skill.title} className="skill-card" index={i}>
              <i className={`bi ${skill.icon}`}></i>
              <div>
                <h3>{skill.title}</h3>
                <p>{skill.text}</p>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* =====================================
          PROJECTS
      ===================================== */}
      <section
        className="portfolio-section1 projects-section"
        id="projects"
        ref={projectsRef}
      >
        <motion.span
          className="projects-ghost"
          style={{ x: reduce ? 0 : ghostX }}
          aria-hidden="true"
        >
          WORK
        </motion.span>

        <Reveal className="eyebrow1">A FEW THINGS I'VE BUILT / 04</Reveal>

        <h2 className="section-heading">
          <MaskLines
            lines={["IDEAS INTO", <span className="hl">INTERACTIONS.</span>]}
          />
        </h2>

        <Reveal as="p" className="section-intro">
          A selection of projects that reflect what I'm exploring: useful
          products, thoughtful interfaces, and full-stack problem-solving.
        </Reveal>

        <div className="projects-grid">
          {PROJECTS.map((project, i) => (
            <TiltCard key={project.title} className="project-card1" index={i}>
              <span className="project-number">{project.number}</span>
              <span className="project-icon">
                <i className={`bi ${project.icon}`}></i>
              </span>

              <div>
                <h3>{project.title}</h3>
                <p>{project.text}</p>
                <div className="project-tags1">
                  {project.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* =====================================
          SHUTTER + MY APPROACH
          The dark cover opens from the center to all four sides,
          then the Approach section is revealed underneath.
      ===================================== */}
      <div
        className={`shutter-wrap${shutterEnabled ? "" : " is-plain"}`}
        id="approach"
        ref={shutterRef}
      >
        <div className="shutter-sticky">
          <motion.div
            className="shutter-content"
            style={{ scale: shutterEnabled ? contentScale : 1 }}
          >
            <section className="portfolio-section1 approach-section">
              <Reveal className="eyebrow1">MY APPROACH / 05</Reveal>

              <h2 className="section-heading">
                <MaskLines
                  lines={["THINK IT.", <span className="hl">BUILD IT. REFINE IT.</span>]}
                />
              </h2>

              {/* line that draws itself as the shutter opens */}
              <motion.div
                className="process-line"
                style={{ scaleX: shutterEnabled ? lineScale : 1 }}
              />

              <div className="process-grid">
                {PROCESS.map((step, i) => (
                  <TiltCard key={step.number} className="process-card1" index={i}>
                    <span className="process-number">{step.number}</span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </TiltCard>
                ))}
              </div>
            </section>
          </motion.div>

          {shutterEnabled && (
            <motion.div
              className="shutter-cover"
              style={{ clipPath: shutterClip, WebkitClipPath: shutterClip }}
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      {/* =====================================
          CONTACT
      ===================================== */}
      <section className="contact-section1" id="contact" ref={contactRef}>
        <Reveal className="eyebrow1">HAVE AN IDEA? / 06</Reveal>

        <h2 className="contact-heading">
          <MaskLine style={{ x: reduce ? 0 : cLeft }}>LET'S MAKE</MaskLine>
          <MaskLine delay={0.12} style={{ x: reduce ? 0 : cRight }}>
            SOMETHING
          </MaskLine>
          <MaskLine delay={0.24} style={{ x: reduce ? 0 : cLeft }}>
            MATTER.
          </MaskLine>
        </h2>

        <div className="contact-bottom">
          <Reveal as="p" className="contact-copy">
            I'm open to connecting, learning, collaborating, and taking on
            opportunities where I can contribute and grow. Have a project or an
            idea? Let's talk.
          </Reveal>

          <Reveal delay={0.12}>
            <Magnetic>
              <Link to="/contact" className="contact-link">
                LET'S CONNECT <i className="bi bi-arrow-up-right"></i>
              </Link>
            </Magnetic>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;