import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Work.css";

const projects = [
  {
    id: "01",
    title: "Propello",
    category: "AI Career Counselling Platform",
    description:
      "An AI-powered career counselling platform that helps students explore career paths, receive guidance, and build their professional future.",
    tags: ["Laravel", "PHP", "Bootstrap", "AI Chatbot"],
    categories: ["fullstack"],
    image: "propello.webp",
    link: "https://github.com/Meer2548/Propello",
    linkType: "github",
  },
  {
    id: "02",
    title: "FITNESS TRACKER",
    category: "Fitness & Workout Dashboard",
    description:
      "A fitness web application featuring workout plans, user dashboards, authentication, and progress tracking through a clean and interactive experience.",
    tags: ["React", "JavaScript", "API", "UI Design"],
    categories: ["fullstack"],
    visual: "visual-forge",
    image: "fitness-tracker.webp",
    link: "https://fitfront-two.vercel.app/",
    linkType: "live",
  },

  {
    id: "03",
    title: "Legal Connect",
    category: "Lawyer Hiring & Case Management Platform",
    description:
      "A legal services platform that connects clients with lawyers, allowing users to find legal professionals, explain their cases, and manage their interactions through dedicated dashboards.",
    tags: ["React", "JavaScript", "CSS", "Dashboard", "Authentication"],
    categories: ["fullstack"],
    visual: "visual-dashboard",
    image: "legal-connect.webp",
    link: "https://github.com/Meer2548/Legal-Connect",
    linkType: "github",
  },

  {
    id: "04",
    title: "Funzone Theme Park",
    category: "E-commerce & Product Display",
    description:
      "A product-focused web experience built around clear presentation, organized product information, and a clean shopping interface.",
    tags: ["Bootstrap-5", "CSS", "E-commerce", "Product Display"],
    categories: ["frontend"],
    visual: "visual-store",
    image: "funzone.webp",
    link: "https://funzoneuniversalpark.netlify.app/",
    linkType: "live",
  },
  {
    id: "05",
    title: "Car Moving",
    category: "Motion & Interaction Design",
    description:
      "An interactive car-themed web experience exploring CSS animations, JavaScript interactions, and creative frontend motion.",
    tags: ["HTML", "CSS", "JavaScript", "CSS Animation"],
    categories: ["frontend", "creative"],
    image: "car-moving.webp",
    link: "https://meer2548.github.io/car-website/",
    linkType: "live",
  },

  {
    id: "06",
    title: "Career Globe",
    category: "Motion & Interaction Design",
    description:
      "An interactive globe-themed web experience exploring CSS animations, JavaScript interactions, and creative frontend motion.",
    tags: ["HTML", "CSS", "JavaScript", "CSS Animation"],
    categories: ["frontend", "creative"],
    image: "career-globe.webp",
    link: "https://meer2548.github.io/Career-Globe/",
    linkType: "live",
  },
];

const filters = [
  { label: "All", value: "all" },
  { label: "Frontend", value: "frontend" },
  { label: "Full Stack", value: "fullstack" },
  { label: "Creative", value: "creative" },
];

/* Root path (leading "/") so the images work on every route.
   TIP: rename the files to simple names (no spaces / brackets) and
   convert them to .webp, then update the "image" fields above. */
const assetUrl = (name) => (name.startsWith("/") ? name : `/${name}`);

const clamp = (value, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

function ProjectCard({ project }) {
  const Card = project.link ? "a" : "article";

  return (
    <Card
      className={`project-card ${project.link ? "project-card-link" : ""}`}
      {...(project.link
        ? {
            href: project.link,
            target: "_blank",
            rel: "noopener noreferrer",
            "aria-label": `Visit ${project.title} website (opens in a new tab)`,
          }
        : {})}
    >
      <div
        className={`project-visual ${project.visual || ""}`}
        aria-hidden="true"
      >
        <span className="project-index">PROJECT / {project.id}</span>

        {project.image ? (
          <img
            className="project-image"
            src={assetUrl(project.image)}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
          />
        ) : project.id === "06" ? (
          <div className="experiment-type">
            LESS IS
            <span>MORE.</span>
          </div>
        ) : (
          <div className="mock-browser">
            <div className="mock-bar">
              <span />
              <span />
              <span />
            </div>

            <div className="mock-content">
              <div className="mock-brand">{project.brand}</div>
              <div className="mock-headline">{project.headline}</div>
              <p className="mock-sub">{project.sub}</p>
              <span className="mock-button">{project.button}</span>
            </div>
          </div>
        )}

        <div className="project-card-actions">
          <span className={`project-link-label ${project.linkType}`}>
            {project.linkType === "github" ? (
              <>
                <i className="bi bi-github" />
                GITHUB
              </>
            ) : (
              <>
                <i className="bi bi-globe2" />
                LIVE NOW
              </>
            )}
          </span>

          <span className="project-open">
            <i className="bi bi-arrow-up-right" />
          </span>
        </div>
      </div>

      <div className="project-info">
        <div>
          <h2 className="project-title">{project.title}</h2>
          <div className="project-category">{project.category}</div>
        </div>

        <span className="project-number">{project.id}</span>
      </div>

      <p className="project-description">{project.description}</p>

      <div className="project-tags">
        {project.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </Card>
  );
}

export default function Work() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [ready, setReady] = useState(false);

  const pageRef = useRef(null);
  const pageBarRef = useRef(null);
  const introRef = useRef(null);
  const stageRef = useRef(null);
  const heroRef = useRef(null);
  const dotRef = useRef(null);
  const workRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);
  const leftCurtainRef = useRef(null);
  const rightCurtainRef = useRef(null);
  const ctaLinkRef = useRef(null);
  const fadeRefs = useRef([]);

  const filteredProjects =
    activeFilter === "all"
      ? projects
      : projects.filter((project) =>
          project.categories.includes(activeFilter)
        );

  /* ===== WAIT FOR THE FONTS, THEN START THE PAGE =====
     (2s safety timeout, so the page can never stay hidden) */
  useEffect(() => {
    let cancelled = false;

    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load('100px "Anton"'),
          document.fonts.load('12px "Space Mono"'),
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

  /* ===== PRELOAD THE PROJECT SCREENSHOTS =====
     Loaded + decoded in the background right away, so they are ready
     long before you scroll to the cards (nothing pops in late). */
  useEffect(() => {
    const holders = [];

    projects.forEach((project) => {
      if (!project.image) return;

      const image = new Image();
      image.decoding = "async";
      image.src = assetUrl(project.image);

      holders.push(image); // keep them alive until the page closes

      if (image.decode) image.decode().catch(() => {});
    });

    return () => {
      holders.length = 0;
    };
  }, []);

  /* ===== HERO INTRO ANIMATION =====
     Starts when the fonts are ready. Uses the Web Animations API on
     inner elements, so it never fights the scroll-driven fade/zoom code. */
  useLayoutEffect(() => {
    if (!ready) return undefined;

    const hero = heroRef.current;
    if (!hero) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return undefined;

    const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

    const run = (name, keyframes, options) => {
      const element = hero.querySelector(`[data-hero="${name}"]`);
      if (!element) return null;

      return element.animate(keyframes, {
        easing: EASE,
        fill: "backwards",
        ...options,
      });
    };

    /* big words: wipe up from the bottom while sliding up */
    const wordFrom = {
      transform: "translateY(55%)",
      clipPath: "inset(100% -5% -25% -5%)",
    };
    const wordTo = {
      transform: "translateY(0)",
      clipPath: "inset(-25% -5% -25% -5%)",
    };

    const animations = [
      run(
        "eyebrow-dot",
        [
          { transform: "scale(0)", opacity: 0 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 600, delay: 100 }
      ),

      run(
        "eyebrow-text",
        [
          { opacity: 0, transform: "translateX(-22px)" },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 800, delay: 180 }
      ),

      run("word-my", [wordFrom, wordTo], { duration: 1100, delay: 280 }),

      run("word-work", [wordFrom, wordTo], { duration: 1100, delay: 430 }),

      /* the red dot after WORK: fades in with a ripple
         (not scaled, because the zoom code measures this dot) */
      run(
        "dot",
        [
          { opacity: 0, boxShadow: "0 0 0 0 rgba(226, 49, 37, 0.65)" },
          {
            opacity: 1,
            boxShadow: "0 0 0 0 rgba(226, 49, 37, 0.65)",
            offset: 0.3,
          },
          { opacity: 1, boxShadow: "0 0 0 26px rgba(226, 49, 37, 0)" },
        ],
        { duration: 1100, delay: 1000 }
      ),

      run(
        "description",
        [
          { opacity: 0, transform: "translateY(26px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 900, delay: 800 }
      ),

      run(
        "count",
        [
          { opacity: 0, transform: "translateY(26px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 900, delay: 950 }
      ),

      run("hint", [{ opacity: 0 }, { opacity: 1 }], {
        duration: 800,
        delay: 1400,
      }),
    ].filter(Boolean);

    return () => {
      animations.forEach((animation) => animation.cancel());
    };
  }, [ready]);

  /* ===== PAGE SCROLL PROGRESS BAR (top of the screen) ===== */
  useEffect(() => {
    const bar = pageBarRef.current;
    if (!bar) return undefined;

    let raf = 0;
    let max = 0;
    let last = -1;

    /* measured only when the page size changes, not on every scroll */
    const measureMax = () => {
      max = document.documentElement.scrollHeight - window.innerHeight;
    };

    const update = () => {
      raf = 0;

      const progress = max > 0 ? clamp(window.scrollY / max) : 0;

      if (progress !== last) {
        last = progress;
        bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    const onResize = () => {
      measureMax();
      onScroll();
    };

    measureMax();
    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);

    let resizeObserver;

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(document.body);
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, []);

  /* ===== SCROLL-DRIVEN INTRO ===== */
  useEffect(() => {
    const page = pageRef.current;
    const intro = introRef.current;
    const stage = stageRef.current;
    const hero = heroRef.current;
    const dot = dotRef.current;
    const work = workRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    const leftCurtain = leftCurtainRef.current;
    const rightCurtain = rightCurtainRef.current;

    if (
      !page ||
      !intro ||
      !stage ||
      !hero ||
      !dot ||
      !work ||
      !track ||
      !bar ||
      !leftCurtain ||
      !rightCurtain
    ) {
      return undefined;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      document.documentElement.classList.add("work-static");
      return () => {
        document.documentElement.classList.remove("work-static");
      };
    }

    const RED = [226, 49, 37];
    let ink = [23, 23, 23];

    let vh = 0;
    let vw = 0;
    let zoomDistance = 0;
    let curtainDistance = 0;
    let scaleAmount = 1;
    let horizontalDistance = 0;

    let raf = 0;
    let measureRaf = 0;
    let lastW = stage.clientWidth;

    /* Remembers what is already written, so unchanged values are never
       written again (most scroll frames only change one or two things). */
    const cache = {};

    const put = (element, key, prop, value) => {
      if (cache[key] === value) return;
      cache[key] = value;
      element.style[prop] = value;
    };

    const ease = (value) =>
      value < 0.5
        ? 2 * value * value
        : 1 - Math.pow(-2 * value + 2, 2) / 2;

    /* read --ink so the dot outline follows the light / dark theme */
    const readInk = () => {
      const value = getComputedStyle(page)
        .getPropertyValue("--ink")
        .trim();
      const match = /^#?([0-9a-f]{6})$/i.exec(value);

      if (match) {
        const n = parseInt(match[1], 16);
        ink = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      }
    };

    const render = () => {
      /* ---- READ ---- */
      const y = -intro.getBoundingClientRect().top;

      const zoomProgress = clamp(y / zoomDistance);
      const curtainProgress = clamp((y - zoomDistance) / curtainDistance);
      const horizontalProgress = clamp(
        (y - zoomDistance - curtainDistance) / (horizontalDistance || 1)
      );

      const isOpen = y >= zoomDistance;

      /* ---- WRITE ---- */

      /* 1 - zoom into the dot; it turns red as it grows */
      put(
        hero,
        "heroScale",
        "transform",
        `scale(${Math.pow(scaleAmount, zoomProgress).toFixed(4)})`
      );

      const dotProgress = clamp(zoomProgress / 0.3);

      put(
        dot,
        "dotBg",
        "background",
        `rgba(${RED[0]},${RED[1]},${RED[2]},${dotProgress.toFixed(3)})`
      );

      put(
        dot,
        "dotBorder",
        "borderColor",
        `rgb(${Math.round(
          ink[0] + (RED[0] - ink[0]) * dotProgress
        )},${Math.round(
          ink[1] + (RED[1] - ink[1]) * dotProgress
        )},${Math.round(ink[2] + (RED[2] - ink[2]) * dotProgress)})`
      );

      const fadeOpacity = (1 - clamp(zoomProgress / 0.25)).toFixed(3);

      fadeRefs.current.forEach((element, index) => {
        if (element) put(element, `fade${index}`, "opacity", fadeOpacity);
      });

      /* swap: screen is fully red here, so hero -> curtains is invisible */
      put(hero, "heroVis", "visibility", isOpen ? "hidden" : "visible");
      put(work, "workVis", "visibility", isOpen ? "visible" : "hidden");
      put(
        leftCurtain,
        "leftVis",
        "visibility",
        isOpen ? "visible" : "hidden"
      );
      put(
        rightCurtain,
        "rightVis",
        "visibility",
        isOpen ? "visible" : "hidden"
      );

      /* 2 - curtains split open */
      const curtainEase = ease(curtainProgress);

      put(
        leftCurtain,
        "leftX",
        "transform",
        `translateX(${(-curtainEase * 100).toFixed(3)}%)`
      );
      put(
        rightCurtain,
        "rightX",
        "transform",
        `translateX(${(curtainEase * 100).toFixed(3)}%)`
      );

      put(
        work,
        "workOpacity",
        "opacity",
        (0.2 + 0.8 * clamp(curtainProgress * 1.4)).toFixed(3)
      );
      put(
        work,
        "workScale",
        "transform",
        `scale(${(0.93 + 0.07 * curtainEase).toFixed(4)})`
      );

      /* 3 - cards travel sideways */
      put(
        track,
        "trackX",
        "transform",
        `translateX(${(-horizontalDistance * horizontalProgress).toFixed(2)}px)`
      );

      put(
        bar,
        "bar",
        "transform",
        `scaleX(${horizontalProgress.toFixed(4)})`
      );
    };

    const measure = () => {
      /* the pinned stage is 100svh, so this stays stable when a phone's
         address bar shows / hides (window.innerHeight does not) */
      vh = stage.offsetHeight || window.innerHeight;
      vw = stage.clientWidth || window.innerWidth;

      hero.style.transform = "none";
      track.style.transform = "none";

      const heroRect = hero.getBoundingClientRect();
      const dotRect = dot.getBoundingClientRect();

      const originX = dotRect.left - heroRect.left + dotRect.width / 2;
      const originY = dotRect.top - heroRect.top + dotRect.height / 2;

      const radius = Math.hypot(
        Math.max(originX, heroRect.width - originX),
        Math.max(originY, heroRect.height - originY)
      );

      scaleAmount = (radius / (dotRect.width / 2)) * 1.05;

      hero.style.transformOrigin = `${originX}px ${originY}px`;

      zoomDistance = vh * 1.6;
      curtainDistance = vh * 0.9;

      horizontalDistance = Math.max(0, track.scrollWidth - vw);

      intro.style.height = `${
        vh + zoomDistance + curtainDistance + horizontalDistance
      }px`;

      /* the inline styles above were reset, so forget what was cached */
      Object.keys(cache).forEach((key) => delete cache[key]);

      render();
    };

    const onScroll = () => {
      if (raf) return;

      raf = window.requestAnimationFrame(() => {
        raf = 0;
        render();
      });
    };

    const scheduleMeasure = () => {
      if (measureRaf) return;

      measureRaf = window.requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
      });
    };

    const onResize = () => {
      const width = stage.clientWidth;
      const touch = window.matchMedia("(pointer: coarse)").matches;

      /* phones fire "resize" when the address bar shows / hides while
         scrolling: nothing changed, so don't re-measure everything */
      if (width === lastW && touch) return;

      lastW = width;
      scheduleMeasure();
    };

    /* re-read colours whenever the theme attribute changes on <html> */
    const themeObserver = new MutationObserver(() => {
      readInk();
      Object.keys(cache).forEach((key) => delete cache[key]);
      render();
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-bs-theme", "data-theme"],
    });

    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(track);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", scheduleMeasure);

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleMeasure);
    }

    readInk();
    measure();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (measureRaf) window.cancelAnimationFrame(measureRaf);

      themeObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", scheduleMeasure);
    };
  }, [activeFilter]);

  /* ===== CTA REVEAL ===== */
  useEffect(() => {
    const elements = document.querySelectorAll(".work-page .reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("in-view"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            currentObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  /* ===== STICKY / MAGNETIC "GET IN TOUCH" BUTTON =====
     Only active while the button is on screen, and it measures at most
     once per frame. */
  useEffect(() => {
    const button = ctaLinkRef.current;
    if (!button) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const canHover = window.matchMedia("(hover: hover)").matches;

    if (reduceMotion || !canHover) return undefined;

    const RANGE = 90; /* px around the button where it starts to attract */
    const PULL = 0.35; /* how far it follows the cursor */
    const SMOOTH = 0.15; /* lower = softer / slower */

    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let frame = null;
    let onScreen = false;

    const tick = () => {
      /* where should the button go, based on the latest mouse position */
      const rect = button.getBoundingClientRect();

      /* centre of the button without the current offset */
      const centerX = rect.left + rect.width / 2 - x;
      const centerY = rect.top + rect.height / 2 - y;

      const dx = mouseX - centerX;
      const dy = mouseY - centerY;

      const outsideX = Math.max(0, Math.abs(dx) - rect.width / 2);
      const outsideY = Math.max(0, Math.abs(dy) - rect.height / 2);

      if (onScreen && Math.hypot(outsideX, outsideY) < RANGE) {
        targetX = dx * PULL;
        targetY = dy * PULL;
      } else {
        targetX = 0;
        targetY = 0;
      }

      x += (targetX - x) * SMOOTH;
      y += (targetY - y) * SMOOTH;

      const settled =
        targetX === 0 &&
        targetY === 0 &&
        Math.abs(x) < 0.05 &&
        Math.abs(y) < 0.05;

      if (settled) {
        x = 0;
        y = 0;
        button.style.transform = "";
        frame = null;
        return;
      }

      button.style.transform = `translate(${x}px, ${y}px)`;
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const onMove = (event) => {
      /* ignore the mouse completely unless the button is on screen
         (or still easing back to rest) */
      if (!onScreen && x === 0 && y === 0) return;

      mouseX = event.clientX;
      mouseY = event.clientY;
      start();
    };

    const onLeaveWindow = () => {
      mouseX = -9999;
      mouseY = -9999;
      start();
    };

    let visibilityObserver;

    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (!onScreen) start();
      });
      visibilityObserver.observe(button);
    } else {
      onScreen = true;
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeaveWindow);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener(
        "mouseleave",
        onLeaveWindow
      );
      if (visibilityObserver) visibilityObserver.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      button.style.transform = "";
    };
  }, []);

  return (
    <main
      className={`work-page${ready ? " is-ready" : ""}`}
      id="top"
      ref={pageRef}
    >
      {/* PAGE SCROLL PROGRESS (top of the screen) */}
      <div className="page-progress" ref={pageBarRef} aria-hidden="true" />

      <section className="intro" id="projects" ref={introRef}>
        <div className="stage" ref={stageRef}>
          {/* WORK LAYER */}
          <div className="work-layer" ref={workRef}>
            <div className="work-toolbar">
              <div className="toolbar-label">[ EXPLORE THE WORK ]</div>

              <div className="filter-list" aria-label="Filter projects">
                {filters.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    className={`filter-btn ${
                      activeFilter === filter.value ? "active" : ""
                    }`}
                    onClick={() => setActiveFilter(filter.value)}
                    aria-pressed={activeFilter === filter.value}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hscroll" ref={trackRef}>
              {filteredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>

            {/* SLIDER PROGRESS (bottom) */}
            <div className="progress" aria-hidden="true">
              <i ref={barRef} />
            </div>
          </div>

          {/* HERO LAYER */}
          <header className="hero-layer" ref={heroRef}>
            <div className="hero-inner">
              <div
                className="eyebrow fade"
                ref={(element) => {
                  fadeRefs.current[1] = element;
                }}
              >
                <span className="eyebrow-dot" data-hero="eyebrow-dot" />
                <span
                  className="eyebrow-text"
                  data-hero="eyebrow-text"
                  style={{ display: "inline-block" }}
                >
                  A collection of things I've built
                </span>
              </div>

              <h1 className="hero-title">
                <span
                  className="fade"
                  ref={(element) => {
                    fadeRefs.current[2] = element;
                  }}
                >
                  <span
                    data-hero="word-my"
                    style={{ display: "inline-block" }}
                  >
                    MY
                  </span>
                </span>
                <br />
                <span
                  className="outline fade"
                  ref={(element) => {
                    fadeRefs.current[3] = element;
                  }}
                >
                  <span
                    data-hero="word-work"
                    style={{ display: "inline-block" }}
                  >
                    WORK
                  </span>
                </span>
                <span className="dot" data-hero="dot" ref={dotRef} />
              </h1>

              <div
                className="hero-bottom fade"
                ref={(element) => {
                  fadeRefs.current[4] = element;
                }}
              >
                <p className="hero-description" data-hero="description">
                  From creative interfaces to functional web applications. I
                  turn ideas into digital experiences, one project at a time.
                  Scroll through a selection of my work.
                </p>

                <div className="project-count" data-hero="count">
                  SELECTED PROJECTS <span>/ 06</span>
                </div>
              </div>
            </div>

            <div
              className="scroll-hint fade"
              ref={(element) => {
                fadeRefs.current[5] = element;
              }}
            >
              <span data-hero="hint" style={{ display: "inline-block" }}>
                Scroll ↓
              </span>
            </div>
          </header>

          {/* CURTAINS */}
          <div className="curtain l" ref={leftCurtainRef} aria-hidden="true" />
          <div className="curtain r" ref={rightCurtainRef} aria-hidden="true" />
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="work-cta">
        <div className="cta-inner">
          <div className="cta-eyebrow reveal">HAVE SOMETHING IN MIND?</div>

          <h2 className="cta-title reveal">
            LET'S MAKE
            <br />
            <span>IT HAPPEN.</span>
          </h2>

          <div className="cta-bottom reveal">
            <p>
              Have a project, an idea, or an opportunity?
              <br />
              Let's talk about what we can build together.
            </p>

            <Link to="/contact" className="cta-link" ref={ctaLinkRef}>
              GET IN TOUCH <i className="bi bi-arrow-up-right" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}