import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { categories, products } from "@/data/products";
import TrustSection from "./TrustSection";
import "./StudioScroll.css";

/*
 * "Enter the studio": a scroll-driven hero.
 *
 * A sticky, full-viewport 3D scene sits behind normally scrolling content. Scrolling moves a
 * camera forward through a dark walnut gallery of AYRA products: first through a glowing lamp
 * frame, then down a corridor of frames on both sides while the copy rises up the centre line.
 * Once the last feature has gone, the camera flies into a warm cream light that runs straight
 * into the testimonial section.
 *
 * Scroll -> camera mapping:
 *   end  = lastBlock.bottom + 0.75 x viewport      track height = end + viewport
 *   p    = clamp((scrollY - track.top) / end)
 *   knee = lastBlock.bottom / end
 *   c    = p < knee ? p / knee x 0.46 : 0.46 -> 1     (camera stays in the gallery while text is on screen)
 * The rendered value eases toward c every frame (x 0.22), so scrubbing back reverses smoothly.
 */

const STUDIO_IMAGES = Object.entries(
  import.meta.glob("../../assets/studio/*.webp", { eager: true, import: "default" }) as Record<string, string>,
).sort(([a], [b]) => a.localeCompare(b));

/** The centre frame you fly through first. */
const INTRO_IMAGE = "lamp-woven";
const INTRO_SRC = STUDIO_IMAGES.find(([path]) => path.includes(INTRO_IMAGE))?.[1] ?? STUDIO_IMAGES[0][1];
const SIDE_SRCS = STUDIO_IMAGES.map(([, src]) => src).filter((src) => src !== INTRO_SRC);

const CATEGORY_COUNT = categories.filter((c) => c !== "All").length;
/** Rounded down to the nearest ten, e.g. 41 products -> "40+", so it stays true as the catalogue grows. */
const PRODUCT_COUNT_LABEL = `${Math.floor(products.length / 10) * 10}+`;

const PERSPECTIVE = 1000; // must match .ss-stage perspective
const TRAVEL = 9000; // camera distance over the whole track
const INTRO_DISTANCE = 650; // the glowing lamp frame you fly through first
const FIRST_SIDE_DISTANCE = 760;
const SPACING = 420; // between consecutive side frames (they alternate left / right)
const FRAME_SRCS = [INTRO_SRC, ...SIDE_SRCS];
const FOG_START = 1500;
const FOG_END = 5200;
const DUST_COUNT = 150;
const KNEE_SHARE = 0.46;
const EASE = 0.22;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Deterministic pseudo-random in [0, 1) so the layout is identical on every load. */
const rand = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Panel = { el: HTMLElement; d: number; x: number; y: number; w: number };
type Mote = { x: number; y: number; d: number; size: number; phase: number; glow: number };

const Icon = ({ name }: { name: "chat" | "range" | "check" | "rupee" | "chevrons" }) => {
  const common = { className: "ss-icon", viewBox: "0 0 34 34", fill: "none", "aria-hidden": true } as const;
  const ring = (
    <circle cx="17" cy="17" r="15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0.1 3.6" />
  );
  switch (name) {
    case "chat":
      return (
        <svg {...common}>
          {ring}
          <path
            d="M10 12.6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5.2a3 3 0 0 1-3 3h-4.6l-3.9 3.3v-3.3H13a3 3 0 0 1-3-3z"
            fill="currentColor"
          />
        </svg>
      );
    case "range":
      return (
        <svg {...common}>
          <rect x="3.5" y="19" width="8" height="10" rx="1.2" fill="currentColor" />
          <rect x="13" y="12.5" width="8" height="16.5" rx="1.2" fill="currentColor" />
          <rect x="22.5" y="5" width="8" height="24" rx="1.2" fill="currentColor" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          {ring}
          <circle cx="17" cy="17" r="9.5" fill="currentColor" />
          <path d="m12.8 17.3 2.9 2.9 5.6-5.9" stroke="#1a120c" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "rupee":
      return (
        <svg {...common}>
          <path
            d="M9.5 7.5h15M9.5 13.5h15M12 7.5h3.6a6 6 0 0 1 0 12H12l10 8"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "chevrons":
      return (
        <svg {...common}>
          <path d="m7.5 8 9 9-9 9M17 8l9 9-9 9" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

const StudioScroll = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const whiteoutRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const mistARef = useRef<HTMLDivElement>(null);
  const mistBRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = dustRef.current;
    const last = lastRef.current;
    if (!track || !stage || !canvas || !last) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const panelEls = Array.from(stage.querySelectorAll<HTMLElement>(".ss-panel"));
    const panels: Panel[] = panelEls.map((el, i) => ({
      el,
      d: i === 0 ? INTRO_DISTANCE : FIRST_SIDE_DISTANCE + (i - 1) * SPACING,
      x: 0,
      y: 0,
      w: 0,
    }));
    const motes: Mote[] = Array.from({ length: DUST_COUNT }, (_, i) => ({
      x: rand(i + 1) * 2 - 1,
      y: rand(i + 101) * 2 - 1,
      d: rand(i + 201) * (FOG_END + PERSPECTIVE * 0.5),
      size: 0.6 + rand(i + 301) * 1.6,
      phase: rand(i + 401) * Math.PI * 2,
      glow: 0.35 + rand(i + 501) * 0.55,
    }));

    let vw = 0;
    let vh = 0;
    let dpr = 1;
    let end = 1;
    let knee = 0.8;
    let trackTop = 0;
    let textBand = 400;
    let coverInner = Infinity; // distance from centre where the load-screen side text begins
    let target = 0;
    let cur = -1;
    let navTone: "dark" | "light" | null = null;

    const layout = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const lastBottom = last.offsetTop + last.offsetHeight;
      end = lastBottom + 0.75 * vh;
      knee = lastBottom / end;
      track.style.height = `${Math.round(end + vh)}px`;
      trackTop = track.getBoundingClientRect().top + window.scrollY;

      const portrait = vw <= 609 || vh > vw;
      const base = Math.min(vw, vh);
      const sideW = portrait ? Math.min(0.45 * vw, 270) : Math.min(Math.max(0.34 * base, 190), 450);
      const gapX = portrait ? 0.22 * vw : 0.3 * vw;
      // Half-width of the text column (features reach 378u from the axis on desktop).
      const u = Math.min(vh / 800, vw / 716);
      textBand = portrait ? 0.75 * vw : 400 * u;
      const coverShown = !portrait && vw > 900;
      const sideInset = Math.max(36, (vw - 1440) / 2 + 36);
      coverInner = coverShown ? vw / 2 - sideInset - Math.min(300, 0.21 * vw) - 20 : Infinity;
      panels.forEach((p, i) => {
        const w = i === 0 ? Math.min(0.688 * base, 632) : sideW; // centre frame: 7% smaller than 0.74 / 680
        p.w = w;
        p.el.style.width = `${w}px`;
        p.el.style.height = `${(w * 4) / 3}px`;
        p.el.style.marginLeft = `${-w / 2}px`;
        p.el.style.marginTop = `${(-w * 2) / 3}px`;
        if (i === 0) {
          p.x = 0;
          p.y = -0.01 * vh;
        } else {
          const side = i % 2 ? 1 : -1;
          p.x = side * (w / 2 + gapX + rand(i) * 0.07 * vw);
          p.y = (rand(i + 50) * 2 - 1) * 0.13 * vh;
        }
      });

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      cur = -1; // force a full render
    };

    const readTarget = () => {
      const p = clamp01((window.scrollY - trackTop) / end);
      const c = p < knee ? (p / knee) * KNEE_SHARE : KNEE_SHARE + ((p - knee) / (1 - knee)) * (1 - KNEE_SHARE);
      return { p, c };
    };

    const renderScene = (c: number, p: number) => {
      const cam = c * TRAVEL;
      const glow = smooth(0.4, 0.97, c);
      const whiteout = smooth(0.8, 1, c);
      // While copy is on screen, frames behind the text column sink into the haze.
      const textPresence = smooth(0.015, 0.06, p) * (1 - smooth(knee - 0.01, knee + 0.04, p));
      // On load, frames that slide under the side text are dimmed until it scrolls away.
      const coverPresence = 1 - smooth(0, 0.05, p);

      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        const dist = panel.d - cam;
        if (dist > FOG_END || dist < -0.62 * PERSPECTIVE) {
          panel.el.style.visibility = "hidden";
          continue;
        }
        const fog = 1 - smooth(FOG_START, FOG_END, dist);
        // The centred lamp frame dissolves just as you pass through it, clearing the way for the headline.
        const near =
          i === 0
            ? smooth(-0.3 * PERSPECTIVE, 0.15 * PERSPECTIVE, dist)
            : smooth(-0.62 * PERSPECTIVE, -0.12 * PERSPECTIVE, dist);
        // A frame only brightens once its inner edge has cleared the text column.
        const scale = PERSPECTIVE / (PERSPECTIVE + dist);
        const innerEdge = (Math.abs(panel.x) - panel.w / 2) * scale;
        const behindText = 1 - smooth(textBand * 0.88, textBand * 1.06, innerEdge);
        const outerEdge = (Math.abs(panel.x) + panel.w / 2) * scale;
        const behindCover = i === 0 ? 0 : smooth(coverInner - 10, coverInner + 30, outerEdge);
        const opacity =
          fog * near * (1 - whiteout) * (1 - 0.84 * textPresence * behindText) * (1 - 0.85 * coverPresence * behindCover);
        if (opacity < 0.01) {
          panel.el.style.visibility = "hidden";
          continue;
        }
        panel.el.style.visibility = "visible";
        panel.el.style.zIndex = String(Math.round(FOG_END + PERSPECTIVE - dist)); // nearer frames on top
        panel.el.style.opacity = opacity.toFixed(3);
        panel.el.style.transform = `translate3d(${panel.x.toFixed(1)}px, ${panel.y.toFixed(1)}px, ${(-dist).toFixed(1)}px)`;
      }

      if (lightRef.current) {
        lightRef.current.style.opacity = (0.35 + 0.65 * glow).toFixed(3);
        lightRef.current.style.transform = `scale(${(0.12 + 2.9 * Math.pow(glow, 2.2)).toFixed(3)})`;
      }
      if (whiteoutRef.current) whiteoutRef.current.style.opacity = whiteout.toFixed(3);
      if (scrimRef.current) scrimRef.current.style.opacity = (1 - glow).toFixed(3);
      if (mistARef.current) {
        mistARef.current.style.transform = `translate3d(${(-22 * c).toFixed(2)}vw, ${(6 * c).toFixed(2)}vh, 0) scale(${(1 + 0.4 * c).toFixed(3)})`;
      }
      if (mistBRef.current) {
        mistBRef.current.style.transform = `translate3d(${(26 * c).toFixed(2)}vw, ${(-5 * c).toFixed(2)}vh, 0) scale(${(1 + 0.5 * c).toFixed(3)})`;
      }
      if (cueRef.current) cueRef.current.style.opacity = (1 - clamp01(p * 14)).toFixed(3);

      const tone = whiteout > 0.35 || p >= 1 ? "light" : "dark";
      if (tone !== navTone) {
        navTone = tone;
        window.dispatchEvent(new CustomEvent("ayra:navtone", { detail: tone }));
      }
    };

    const renderDust = (c: number, time: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cam = c * TRAVEL;
      const ring = FOG_END + PERSPECTIVE * 0.5;
      const cx = vw / 2;
      const cy = vh * 0.48;
      const fadeOut = 1 - smooth(0.82, 0.98, c);
      if (fadeOut <= 0) return;
      for (const m of motes) {
        const dist = ((((m.d - cam) % ring) + ring) % ring) - PERSPECTIVE * 0.5;
        const s = PERSPECTIVE / (PERSPECTIVE + dist);
        const drift = reduceMotion ? 0 : Math.sin(time * 0.00035 + m.phase) * 18;
        const x = cx + (m.x * vw * 0.9 + drift * 0.6) * s;
        const y = cy + (m.y * vh * 0.75 + drift) * s;
        const fog = 1 - smooth(FOG_START * 0.6, FOG_END * 0.8, dist);
        const near = smooth(-0.5 * PERSPECTIVE, -0.15 * PERSPECTIVE, dist);
        const twinkle = reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(time * 0.002 + m.phase * 3);
        const a = m.glow * fog * near * twinkle * fadeOut;
        if (a < 0.02) continue;
        const r = m.size * s * dpr;
        ctx.fillStyle = `rgba(255, 214, 160, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x * dpr, y * dpr, Math.max(0.4, r), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let raf = 0;
    let lastTime = 0;
    const frame = (time: number) => {
      const { p, c } = readTarget();
      target = c;
      const inView = window.scrollY < trackTop + end + vh;
      // EASE per 60 fps frame, made frame-rate independent so 120 Hz screens feel the same.
      const frames = lastTime ? Math.min(30, ((time - lastTime) / 1000) * 60) : 1;
      lastTime = time;
      if (cur < 0 || reduceMotion) cur = target;
      else cur += (target - cur) * (1 - Math.pow(1 - EASE, frames));
      if (Math.abs(target - cur) < 1e-5) cur = target;
      if (inView) {
        renderScene(cur, p);
        renderDust(cur, time);
      }
      raf = requestAnimationFrame(frame);
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(last);
    window.addEventListener("resize", layout);
    document.fonts?.ready.then(layout);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", layout);
      window.dispatchEvent(new CustomEvent("ayra:navtone", { detail: "light" }));
    };
  }, []);

  return (
    <div className="ss-root">
      <div ref={trackRef} className="ss-track">
        <div className="ss-scene" aria-hidden="true">
          <div className="ss-bg" />
          <div ref={mistARef} className="ss-mist ss-mist--a" />
          <div ref={mistBRef} className="ss-mist ss-mist--b" />
          <div ref={stageRef} className="ss-stage">
            {FRAME_SRCS.map((src, i) => (
              <figure key={i} className={`ss-panel${i === 0 ? " ss-panel--intro" : ""}`}>
                <img src={src} alt="" draggable={false} decoding="async" />
              </figure>
            ))}
          </div>
          <canvas ref={dustRef} className="ss-dust" />
          <div ref={lightRef} className="ss-light" />
          <div ref={scrimRef} className="ss-scrim" />
          <div ref={whiteoutRef} className="ss-whiteout" />
          <div ref={cueRef} className="ss-cue">
            Scroll to enter the studio
          </div>
        </div>

        <div className="ss-content">
          <div className="ss-cover">
            <aside className="ss-side ss-side--left" aria-label="About AYRA">
              <p className="ss-side-eyebrow">AYRA – The Wooden Studio</p>
              <p className="ss-side-title">Handcrafted wooden items for offices &amp; homes</p>
              <p className="ss-side-body">
                Trays, desk organizers, lamps and decor, finished by skilled artisans in Rajasthan for corporate gifting
                and everyday use.
              </p>
              <Link to="/products" className="ss-side-link">
                Explore the collection <span aria-hidden="true">→</span>
              </Link>
            </aside>

            <aside className="ss-side ss-side--right" aria-label="The studio at a glance">
              <p className="ss-side-eyebrow">The studio at a glance</p>
              <dl className="ss-facts">
                <div>
                  <dt>{PRODUCT_COUNT_LABEL}</dt>
                  <dd>handcrafted products in the catalogue</dd>
                </div>
                <div>
                  <dt>{CATEGORY_COUNT}</dt>
                  <dd>categories, from desk organizers to table lamps</dd>
                </div>
              </dl>
              <p className="ss-side-foot">
                <span>Made in Rajasthan</span>
                <span>Delivered across India</span>
              </p>
            </aside>
          </div>

          <header className="ss-intro">
            <p className="ss-eyebrow">WHY AYRA</p>
            <h1 className="ss-title">
              <span>Crafted</span>
              <span>by hand.</span>
              <span>Kept for</span>
              <span>years.</span>
            </h1>
          </header>

          <article className="ss-feature ss-feature--l ss-row-1 ss-feature--first">
            <Icon name="chat" />
            <h3>
              One chat,{" "}
              <br />
              whole order
            </h3>
            <p>
              Share products, quantities and cities
              <br /> on WhatsApp and get pricing and
              <br /> delivery details for the whole order.
            </p>
          </article>

          <article className="ss-feature ss-feature--r ss-row-1">
            <Icon name="range" />
            <h3>
              A piece for{" "}
              <br />
              every desk
            </h3>
            <p>
              Trays, organizers, lamps, decor and
              <br /> kitchenware: one studio for gifts at
              <br /> every level of your team.
            </p>
          </article>

          <article className="ss-feature ss-feature--l ss-row-2">
            <Icon name="check" />
            <h3>
              Solid wood,{" "}
              <br />
              hand finished
            </h3>
            <p>
              Natural wood, chosen for its grain,
              <br /> responsibly sourced and finished by
              <br /> skilled artisans in Rajasthan.
            </p>
          </article>

          <article className="ss-feature ss-feature--r ss-row-2">
            <Icon name="rupee" />
            <h3>
              Clear pricing{" "}
              <br />
              up front
            </h3>
            <p>
              Tell us what you need and how many.
              <br /> We share the price and delivery details
              <br /> before you commit to anything.
            </p>
          </article>

          <article ref={lastRef} className="ss-feature ss-feature--c ss-row-3">
            <Icon name="chevrons" />
            <h3>
              Delivered{" "}
              <br />
              across India
            </h3>
            <p>
              We work from Sardarshahr and Jaipur
              <br /> and deliver to offices and homes
              <br /> anywhere in India.
            </p>
          </article>
        </div>
      </div>

      <TrustSection />
    </div>
  );
};

export default StudioScroll;
