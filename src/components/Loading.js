import React, { useEffect, useRef, useState } from "react";
import "./Loading.css";

const DEFAULT_PHOTOS = [
  "/Meer1.jpg",
  "/Meer2.jpeg",
  "/Meer3.jpeg",
  "/Meer4.jpeg",
];

const NO_ASSETS = [];

const HOLD_MS = 450;
const OPEN_MS = 750;
const MAX_PRELOAD_MS = 4000;

// Creates the complete loader sequence.
// With "reduce motion" it is a calm version with no fast flashing.
const buildTimeline = (n, reduce) => {
  const img = (i) => i % n;

  let frames;

  if (reduce) {
    frames = [
      { type: "black", d: 250, bar: 0 },
      { type: "word", text: "MEER'S", d: 700, bar: 0 },
      { type: "word", text: "PORTFOLIO", d: 700, bar: 0 },
    ];
  } else {
    frames = [
      { type: "black", d: 650, bar: 0 },
      { type: "word", text: "MEER'S", d: 520, bar: 0 },
      { type: "black", d: 140, bar: 0 },

      { type: "image", img: img(0), d: 480, bar: 0 },
      { type: "word", text: "PORTFOLIO", d: 500, bar: 0 },

      { type: "image", img: img(1), d: 460, bar: 0 },
      { type: "word", text: "IS", d: 440, bar: 0 },

      { type: "image", img: img(2), d: 440, bar: 0 },
      { type: "word", text: "STARTING", d: 420, bar: 0 },

      { type: "image", img: img(3), d: 440, bar: 0 },
      { type: "word", text: "NOW!", d: 480, bar: 0 },
    ];

    // Rapid alternating WORDS + IMAGES while shutters close.
    const rapidSequence = [
      { type: "word", text: "MEER'S" },
      { type: "image", img: img(0) },
      { type: "word", text: "PORTFOLIO" },
      { type: "image", img: img(3), flip: true },
      { type: "word", text: "IS" },
      { type: "image", img: img(2) },
      { type: "word", text: "STARTING" },
      { type: "image", img: img(1) },
      { type: "word", text: "NOW!" },
      { type: "image", img: img(3), flip: true },
    ];

    const cycles = 5;
    const totalRapidFrames = rapidSequence.length * cycles;

    for (let i = 0; i < totalRapidFrames; i++) {
      const progress = i / totalRapidFrames;
      const frame = rapidSequence[i % rapidSequence.length];

      // Gradually accelerate the flashes.
      const duration = Math.max(20, 45 - progress * 25);

      frames.push({
        ...frame,
        d: duration,
        bar: 5 + progress * 44.5,
      });
    }
  }

  let t = 0;

  return frames.map((f) => ({
    ...f,
    start: t,
    end: (t += f.d),
  }));
};

const easeInOutCubic = (p) =>
  p < 0.5
    ? 4 * p * p * p
    : 1 - Math.pow(-2 * p + 2, 3) / 2;

/* Resolves when an <img> is loaded AND decoded */
function decodeImg(el) {
  if (!el) return Promise.resolve();

  if (el.decode) return el.decode().catch(() => {});

  return new Promise((resolve) => {
    if (el.complete) {
      resolve();
    } else {
      el.onload = resolve;
      el.onerror = resolve;
    }
  });
}

export default function Loading({
  isOpen = true,
  onFinish = () => {},
  onReveal = () => {}, // fires once, right when the shutters start opening
  photos = DEFAULT_PHOTOS,
  extraAssets = NO_ASSETS, // extra images to warm up (hero photo, portrait...)
  audioSrc = null,
}) {
  const [done, setDone] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const overlayRef = useRef(null);
  const stageRef = useRef(null);
  const wordRef = useRef(null);

  const topRef = useRef(null);
  const bottomRef = useRef(null);
  const hintRef = useRef(null);

  const audioRef = useRef(null);
  const imgRefs = useRef([]);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;

  const photosKey = photos.join("|");
  const extraKey = extraAssets.join("|");

  useEffect(() => {
    if (!isOpen) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const hold = reduce ? 200 : HOLD_MS;

    /* ---------- block scrolling WITHOUT touching overflow ----------
       (overflow:hidden removes the desktop scrollbar, which made the
       whole site re-layout ~15px when the loader finished) */
    const stop = (e) => e.preventDefault();

    const stopKeys = (e) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
          "Spacebar",
        ].includes(e.key)
      ) {
        e.preventDefault();
      }
    };

    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    window.addEventListener("keydown", stopKeys);

    const unlockScroll = () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stopKeys);
    };

    const frames = buildTimeline(photos.length, reduce);
    const total = frames[frames.length - 1].end;

    let cancelled = false;
    let raf = 0;

    // Controls both shutters.
    const setBar = (b) => {
      const scale = Math.max(0, Math.min(1, b / 50));

      if (topRef.current) {
        topRef.current.style.transform = `scaleY(${scale})`;
      }

      if (bottomRef.current) {
        bottomRef.current.style.transform = `scaleY(${scale})`;
      }
    };

    // Changes the visible image or word (only touches what changed).
    let lastImg = -1;

    const showFrame = (frame) => {
      const active = frame.type === "image" ? frame.img : -1;

      if (active !== lastImg) {
        const prev = imgRefs.current[lastImg];
        if (prev) prev.style.opacity = "0";

        const next = imgRefs.current[active];

        if (next) {
          next.style.transform = frame.flip ? "scaleX(-1)" : "none";
          next.style.opacity = "1";
        }

        lastImg = active;
      }

      if (wordRef.current) {
        wordRef.current.textContent =
          frame.type === "word" ? frame.text : "";
      }
    };

    /* "Prime" the photos: showing them at 1% opacity for a moment makes
       the browser rasterize + upload them now, so the first real flash
       of each photo doesn't hitch. */
    let primed = false;

    const setAllImages = (value) => {
      imgRefs.current.forEach((el) => {
        if (el) el.style.opacity = value;
      });
    };

    const run = () => {
      let start = null;
      let idx = 0;
      let shown = -1;
      let opening = false;

      if (!reduce) {
        primed = true;
        setAllImages("0.01");
      }

      const tick = (now) => {
        if (cancelled) return;

        if (start === null) start = now;

        const t = Math.max(0, now - start);

        if (primed && t > 250) {
          primed = false;
          setAllImages("0");
        }

        if (t < total) {
          while (
            idx < frames.length - 1 &&
            t >= frames[idx].end
          ) {
            idx++;
          }

          const frame = frames[idx];

          // Only update text/images when the frame changes.
          if (idx !== shown) {
            shown = idx;
            showFrame(frame);

            if (idx > 0 && hintRef.current) {
              hintRef.current.style.opacity = "0.9";
            }
          }

          const nextBar =
            idx < frames.length - 1
              ? frames[idx + 1].bar
              : 50;

          const progress = Math.min(
            1,
            (t - frame.start) / frame.d
          );

          setBar(
            frame.bar + (nextBar - frame.bar) * progress
          );
        } else if (t < total + hold) {
          // Fully closed black screen.
          setBar(50);

          if (hintRef.current) {
            hintRef.current.style.opacity = "0";
          }
        } else if (t < total + hold + OPEN_MS) {
          // Reveal the website by opening the shutters.
          if (!opening) {
            opening = true;

            overlayRef.current?.classList.add("is-revealing");

            if (stageRef.current) {
              stageRef.current.style.visibility = "hidden";
            }

            // Tell the app to start the site NOW (see App.js notes)
            onRevealRef.current();
          }

          const progress = (t - total - hold) / OPEN_MS;

          setBar(50 * (1 - easeInOutCubic(progress)));
        } else {
          setBar(0);
          unlockScroll();

          setDone(true);
          onFinishRef.current();

          return;
        }

        raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
    };

    /* ---------- preload: fonts + the REAL on-screen photos + extras ---------- */
    const holders = []; // keep extra images alive until we are done

    const domImages = imgRefs.current
      .slice(0, photos.length)
      .map(decodeImg);

    const extra = extraAssets.map((src) => {
      const im = new Image();
      im.decoding = "async";
      im.src = src;
      holders.push(im);
      return decodeImg(im);
    });

    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load('100px "Anton"'),
          document.fonts.load('12px "Space Mono"'),
          document.fonts.load('16px "Inter"'),
          document.fonts.load('16px "DM Sans"'),
        ]).catch(() => {})
      : Promise.resolve();

    Promise.race([
      Promise.all([fonts, ...domImages, ...extra]),
      new Promise((resolve) =>
        setTimeout(resolve, MAX_PRELOAD_MS)
      ),
    ]).then(() => {
      if (!cancelled) run();
    });

    return () => {
      cancelled = true;
      holders.length = 0;

      cancelAnimationFrame(raf);
      unlockScroll();
    };
 }, [isOpen, photosKey, extraKey, extraAssets, photos.length]);

  // Audio toggle.
  const handleClick = () => {
    if (!audioRef.current || !audioSrc) return;

    if (isMuted) {
      audioRef.current.muted = false;

      audioRef.current.play().catch(() => {});
      setIsMuted(false);
    } else {
      audioRef.current.muted = true;
      setIsMuted(true);
    }
  };

  if (!isOpen || done) return null;

  return (
    <div
      ref={overlayRef}
      className="loader-overlay"
      onClick={handleClick}
      aria-hidden="true"
    >
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          loop
          muted
        />
      )}

      {/* Images and words stay BEHIND the shutters */}
      <div
        ref={stageRef}
        className="loader-stage"
      >
        <div className="loader-photos">
          {photos.map((src, i) => (
            <img
              key={src + i}
              ref={(el) => {
                imgRefs.current[i] = el;
              }}
              src={src}
              alt=""
              className="loader-photo"
              decoding="sync"
              draggable={false}
            />
          ))}
        </div>

        <div
          ref={wordRef}
          className="loader-word"
        />
      </div>

      {/* Top and bottom shutters */}
      <div
        ref={topRef}
        className="loader-shutter loader-shutter--top"
      />

      <div
        ref={bottomRef}
        className="loader-shutter loader-shutter--bottom"
      />

      {audioSrc && (
        <span
          ref={hintRef}
          className="loader-hint"
        >
          {isMuted ? "click to unmute" : "sound on"}
        </span>
      )}
    </div>
  );
}