import { useLayoutEffect, useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Loading from "./components/Loading";
import Cursor from "./components/Cursor";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import About from "./components/About";
import Services from "./components/Services";
import Work from "./components/Work";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

/* =====================================
   SETTINGS
===================================== */

/* Photos flashed by the loader */
const LOADER_PHOTOS = [
  "/Meer1.jpg",
  "/Meer2.jpeg",
  "/Meer3.jpeg",
  "/Meer4.jpeg",
];

/* Big images the site needs right after the loader. The loader loads and
   decodes them while it plays, so nothing pops in late.
   These MUST match HERO_PHOTO (LandingPage.jsx), PORTRAIT_SRC (About.jsx)
   and the logo in Navbar.jsx. */
const WARM_ASSETS = ["/meer.webp", "/portrait.png", "/Logo-Meer.png"];

/* false = the loader plays on every visit / refresh (as before).
   true  = it plays once per browser session. */
const LOADER_ONCE_PER_SESSION = false;
const SESSION_KEY = "loaderSeen";

/* true = block right-click, F12, Ctrl+U, Ctrl+S, Ctrl+Shift+I/J/C.
   (It does not really protect the code, so false is recommended.) */
const PROTECT_CONTENT = true;

/* Tab title: "Meer | About", "Meer | Work", ...
   Change the words below to whatever you like. */
const SITE_NAME = "Meer";
const PAGE_TITLES = {
  "/": "Home",
  "/about": "About",
  "/services": "Services",
  "/work": "Work",
  "/contact": "Contact",
};

/* =====================================
   HELPERS
===================================== */

function hasSeenLoader() {
  if (!LOADER_ONCE_PER_SESSION) return false;

  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch (error) {
    return false;
  }
}

function markLoaderSeen() {
  if (!LOADER_ONCE_PER_SESSION) return;

  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch (error) {
    /* storage blocked: the loader just plays again next time */
  }
}

/* Every page change starts at the top */
function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";

    const root = document.documentElement;
    const previous = root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

    root.style.scrollBehavior = previous;
  }, [pathname]);

  return null;
}

/* Sets the browser tab title for the current page */
function PageTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    /* "/about/" and "/about" both match */
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = PAGE_TITLES[path];

    document.title = page ? `${SITE_NAME} | ${page}` : SITE_NAME;
  }, [pathname]);

  return null;
}

function PortfolioProtection() {
  useEffect(() => {
    /* typing fields keep their normal right-click menu (paste, spell-check) */
    const isEditable = (element) =>
      element &&
      element.closest &&
      element.closest("input, textarea, select, [contenteditable='true']");

    const disableRightClick = (e) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    };

    const disableShortcuts = (e) => {
      /* Browser autofill (and some extensions / IMEs) fire keydown events
         with NO key value. Ignore those instead of crashing. */
      if (typeof e.key !== "string") return;

      const key = e.key.toLowerCase();

      if (
        (e.ctrlKey && key === "u") ||
        (e.ctrlKey && e.shiftKey && key === "i") ||
        (e.ctrlKey && e.shiftKey && key === "j") ||
        (e.ctrlKey && e.shiftKey && key === "c") ||
        (e.ctrlKey && key === "s") ||
        key === "f12"
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener("contextmenu", disableRightClick);
    document.addEventListener("keydown", disableShortcuts, true);

    return () => {
      document.removeEventListener("contextmenu", disableRightClick);
      document.removeEventListener("keydown", disableShortcuts, true);
    };
  }, []);

  return null;
}

/* =====================================
   THE SITE
===================================== */

function Portfolio() {
  return (
    <>
      {PROTECT_CONTENT && <PortfolioProtection />}

      <ScrollToTop />
      <PageTitle />

      <Navbar />

      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/work" element={<Work />} />
        <Route path="/contact" element={<Contact />} />

        {/* unknown address -> home page (instead of a blank page) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </>
  );
}

/* =====================================
   APP
   - the cursor is mounted from the very start (it shows over the loader)
   - the site mounts the moment the shutters START opening, so its own
     intro animations play while the loader is revealing it
   - the loader stays on top until it has finished
===================================== */

function App() {
  const [siteStarted, setSiteStarted] = useState(hasSeenLoader);
  const [loaderDone, setLoaderDone] = useState(hasSeenLoader);

  return (
    <BrowserRouter>
      <Cursor />

      {!loaderDone && (
        <Loading
          isOpen={true}
          photos={LOADER_PHOTOS}
          extraAssets={WARM_ASSETS}
          onReveal={() => setSiteStarted(true)}
          onFinish={() => {
            markLoaderSeen();
            setLoaderDone(true);
          }}
        />
      )}

      {siteStarted && <Portfolio />}
    </BrowserRouter>
  );
}

export default App;