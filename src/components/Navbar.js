import { NavLink, useLocation } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";
import Collapse from "bootstrap/js/dist/collapse";

import "bootstrap/dist/css/bootstrap.min.css";
import "./Navbar.css";

/* The animated menu icon.
   TIP: for a faster, offline-proof icon, download this JSON file, put it in
   your public/ folder as menu-v4.json and change this to "/menu-v4.json". */
const MENU_ICON_PATH = "https://useanimations.com/icons/menu-v4.json";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "Contact", href: "/contact" },
];

const DESKTOP_QUERY = "(min-width: 992px)";
const THEME_KEY = "theme";

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch (error) {
    /* storage blocked: fall through */
  }

  return document.documentElement.getAttribute("data-bs-theme") === "dark"
    ? "dark"
    : "light";
}

function Navbar() {
  const location = useLocation();

  const siteNavRef = useRef(null);
  const navRef = useRef(null);
  const togglerRef = useRef(null);
  const menuIconRef = useRef(null);
  const limelightRef = useRef(null);
  const centerRef = useRef(null);
  const collapseInstance = useRef(null);

  const [isDark, setIsDark] = useState(() => getInitialTheme() === "dark");

  /* -------------------------------------
     MOBILE MENU (Bootstrap collapse + Lottie icon)
     + publishes --navbar-height for the pages
  ------------------------------------- */
  useEffect(() => {
    const nav = navRef.current;
    const toggler = togglerRef.current;
    const iconBox = menuIconRef.current;
    const siteNav = siteNavRef.current;

    if (!nav || !toggler || !iconBox || !siteNav) return;

    const root = document.documentElement;
    const collapse = new Collapse(nav, { toggle: false });
    collapseInstance.current = collapse;

    let isOpen = nav.classList.contains("show");
    let animation = null;
    let animationReady = false;
    let destroyed = false;

    const isDesktop = () => window.innerWidth >= 992;

    const updateLabel = (open) => {
      toggler.setAttribute("aria-expanded", String(open));
      toggler.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };

    /* ---------- Lottie icon ---------- */
    const jumpTo = (open) => {
      if (!animation || !animationReady) return;

      animation.goToAndStop(open ? animation.totalFrames - 1 : 0, true);
    };

    const setMenuState = (open, instant = false) => {
      isOpen = open;
      updateLabel(open);

      if (!animation || !animationReady) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (instant || reduceMotion) {
        jumpTo(open);
        return;
      }

      animation.setDirection(open ? 1 : -1);
      animation.play();
    };

    /* lottie-web is loaded after the page is up, so it never blocks
       the first paint. Same animation, same file as before. */
    import("lottie-web")
      .then((module) => {
        if (destroyed) return;

        const lottie = module.default || module;

        animation = lottie.loadAnimation({
          container: iconBox,
          renderer: "svg",
          loop: false,
          autoplay: false,
          path: MENU_ICON_PATH,
        });

        animation.addEventListener("DOMLoaded", () => {
          animationReady = true;
          jumpTo(isOpen);
        });
      })
      .catch(() => {});

    /* ---------- --navbar-height ----------
       Height of the navbar (its bottom edge). Skipped while the mobile
       menu is open, so the pages don't shift when you open it. */
    const measure = () => {
      const menuOpen =
        !isDesktop() &&
        (nav.classList.contains("show") ||
          nav.classList.contains("collapsing"));

      if (menuOpen) return;

      const bottom = Math.round(siteNav.getBoundingClientRect().bottom);
      root.style.setProperty("--navbar-height", `${bottom}px`);
    };

    /* Only listen for outside clicks / Escape while the menu is open */
    const onOutside = (event) => {
      if (isDesktop()) return;
      if (!siteNav.contains(event.target)) collapse.hide();
    };

    const onKey = (event) => {
      if (event.key === "Escape" && !isDesktop()) collapse.hide();
    };

    const handleShow = () => {
      setMenuState(true);
      document.addEventListener("pointerdown", onOutside, { passive: true });
      document.addEventListener("keydown", onKey);
    };

    const handleHide = () => {
      setMenuState(false);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);
    };

    nav.addEventListener("show.bs.collapse", handleShow);
    nav.addEventListener("hide.bs.collapse", handleHide);
    nav.addEventListener("hidden.bs.collapse", measure);

    /* Going to desktop width closes the mobile menu */
    const mq = window.matchMedia(DESKTOP_QUERY);

    const onBreakpoint = (event) => {
      if (event.matches && isOpen) {
        collapse.hide();
        setMenuState(false, true);
      }

      measure();
    };

    if (mq.addEventListener) mq.addEventListener("change", onBreakpoint);
    else mq.addListener(onBreakpoint);

    let resizeObserver;

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(siteNav);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }

    measure();
    updateLabel(isOpen);

    return () => {
      destroyed = true;

      nav.removeEventListener("show.bs.collapse", handleShow);
      nav.removeEventListener("hide.bs.collapse", handleHide);
      nav.removeEventListener("hidden.bs.collapse", measure);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onKey);

      if (mq.removeEventListener) mq.removeEventListener("change", onBreakpoint);
      else mq.removeListener(onBreakpoint);

      if (resizeObserver) resizeObserver.disconnect();

      if (animation) animation.destroy();
      collapse.dispose();

      collapseInstance.current = null;
    };
  }, []);

  const handleMenuToggle = () => {
    collapseInstance.current?.toggle();
  };

  /* Close mobile menu after clicking a link */
  const handleNavClick = () => {
    if (window.innerWidth < 992) {
      collapseInstance.current?.hide();
    }
  };

  /* -------------------------------------
     LIMELIGHT (follows the active route)
  ------------------------------------- */
  useEffect(() => {
    let raf = 0;

    const place = () => {
      raf = 0;

      const nav = siteNavRef.current;
      const center = centerRef.current;
      const limelight = limelightRef.current;

      if (!nav || !center || !limelight) return;

      if (window.innerWidth < 992) {
        limelight.classList.remove("ready");
        return;
      }

      const activeLink = center.querySelector(".nav-link.active");

      if (!activeLink) return;

      /* ---- READ ---- */
      const navRect = nav.getBoundingClientRect();
      const centerRect = center.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();

      const left =
        linkRect.left -
        centerRect.left +
        linkRect.width / 2 -
        limelight.offsetWidth / 2;

      /* ---- WRITE ---- */
      limelight.style.top = `${navRect.top - centerRect.top + 1}px`;
      limelight.style.setProperty("--beam-h", `${navRect.height - 6}px`);
      limelight.style.left = `${left}px`;

      /* First placement: snap into position, THEN enable the slide
         animation (otherwise it sweeps in from the far left). */
      if (!limelight.classList.contains("ready")) {
        void limelight.offsetWidth;
        limelight.classList.add("ready");
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };

    schedule();

    window.addEventListener("resize", schedule);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(schedule);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", schedule);
    };
  }, [location.pathname]);

  /* -------------------------------------
     THEME (saved between visits)
  ------------------------------------- */
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-bs-theme",
      isDark ? "dark" : "light"
    );
  }, [isDark]);

  const toggleTheme = () => {
    const next = !isDark;

    setIsDark(next);

    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch (error) {
      /* storage blocked: the theme still changes, it just isn't saved */
    }
  };

  /* -------------------------------------
     LETTER ROLL ANIMATION
  ------------------------------------- */
  const renderRollingText = (label) => {
    const characters = Array.from(label);
    const center = (characters.length - 1) / 2;

    const renderLetters = () =>
      characters.map((character, index) => {
        const delay = Math.abs(index - center) * 35;

        return (
          <span
            className="roll-letter"
            key={`${label}-${index}`}
            style={{ "--letter-delay": `${delay}ms` }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        );
      });

    return (
      <span className="roll-viewport" aria-hidden="true">
        <span className="roll-row roll-row-top">{renderLetters()}</span>
        <span className="roll-row roll-row-bottom">{renderLetters()}</span>
      </span>
    );
  };

  return (
    <div className="nav-outer">
      <div className="site-nav" ref={siteNavRef}>
        <nav className="navbar navbar-expand-lg">
          {/* LOGO */}
          <NavLink className="brand" to="/" aria-label="Meer home">
            <img
              src="/Logo-Meer.png"
              alt="Meer Logo"
              className="brand-logo"
              decoding="async"
              draggable={false}
            />
          </NavLink>

          {/* MOBILE MENU TOGGLER */}
          <button
            ref={togglerRef}
            id="navToggler"
            className="navbar-toggler ms-auto"
            type="button"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Open menu"
            onClick={handleMenuToggle}
          >
            <span
              className="menu-lottie"
              ref={menuIconRef}
              aria-hidden="true"
            />
          </button>

          {/* NAVIGATION */}
          <div className="collapse navbar-collapse" id="mainNav" ref={navRef}>
            <div className="nav-center" ref={centerRef}>
              <ul className="navbar-nav align-items-lg-center mb-0">
                {LINKS.map((link) => (
                  <li className="nav-item" key={link.label}>
                    <NavLink
                      to={link.href}
                      end={link.href === "/"}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                      }
                      aria-label={link.label}
                      onClick={handleNavClick}
                    >
                      {renderRollingText(link.label)}
                    </NavLink>
                  </li>
                ))}
              </ul>

              {/* LIMELIGHT */}
              <div
                className="limelight"
                ref={limelightRef}
                aria-hidden="true"
              >
                <div className="limelight-beam" />
              </div>
            </div>

            {/* BULB THEME TOGGLE */}
            <button
              id="bulbToggle"
              type="button"
              className={`bulb-toggle btn rounded-circle border shadow-sm ${
                isDark ? "is-dark" : ""
              }`}
              aria-label={
                isDark ? "Switch to light theme" : "Switch to dark theme"
              }
              aria-pressed={isDark}
              title="Toggle light and dark theme"
              onClick={toggleTheme}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                viewBox="0 0 32 32"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="0.7"
                strokeLinecap="round"
              >
                <path
                  strokeWidth="0"
                  d="M9.4 9.9c1.8-1.8 4.1-2.7 6.6-2.7 5.1 0 9.3 4.2 9.3 9.3 0 2.3-.8 4.4-2.3 6.1-.7.8-2 2.8-2.5 4.4 0 .2-.2.4-.5.4-.2 0-.4-.2-.4-.5v-.1c.5-1.8 2-3.9 2.7-4.8 1.4-1.5 2.1-3.5 2.1-5.6 0-4.7-3.7-8.5-8.4-8.5-2.3 0-4.4.9-5.9 2.5-1.6 1.6-2.5 3.7-2.5 6 0 2.1.7 4 2.1 5.6.8.9 2.2 2.9 2.7 4.9 0 .2-.1.5-.4.5h-.1c-.2 0-.4-.1-.4-.4-.5-1.7-1.8-3.7-2.5-4.5-1.5-1.7-2.3-3.9-2.3-6.1 0-2.3 1-4.7 2.7-6.5z"
                />

                <path d="M19.8 28.3h-7.6" />
                <path d="M19.8 29.5h-7.6" />
                <path d="M19.8 30.7h-7.6" />

                <path
                  className="bulb-filament"
                  pathLength="1"
                  fill="none"
                  d="M14.6 27.1c0-3.4 0-6.8-.1-10.2-.2-1-1.1-1.7-2-1.7-1.2-.1-2.3 1-2.2 2.3.1 1 .9 1.9 2.1 2h7.2c1.1-.1 2-1 2.1-2 .1-1.2-1-2.3-2.2-2.3-.9 0-1.7.7-2 1.7 0 3.4 0 6.8-.1 10.2"
                />

                <g className="bulb-rays">
                  <path d="M16 6.4V1.3" />
                  <path d="M26.3 15.8h5.1" />
                  <path d="m22.6 9 3.7-3.6" />
                  <path d="M9.4 9 5.7 5.4" />
                  <path d="M5.7 15.8H.6" />
                </g>
              </svg>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}

export default Navbar;