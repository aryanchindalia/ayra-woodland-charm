import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export type CarouselItem = {
  src: string;
  alt: string;
  /** Products page category this card opens when clicked. */
  category: string;
  /** object-position for the cover crop, e.g. "40% 50%". */
  focus?: string;
};

/*
 * Geometry is defined in the 1440x1080 hero frame ("u" units), centred on x = 720,
 * like the inside of a cylinder: the middle cards are upright 170x280 rectangles and
 * cards grow toward the sides, each outer edge taller than its inner edge.
 *
 *   d = |x - 720| / 706        width = 170 + 48·d²        centre y = 687 - 12·d²
 *   each vertical edge's height = 280 + 92·q^2.6   (q = that edge's own distance)
 *
 * Cards keep an even 26u gap, which pushes each centre outward as the cards widen.
 * Past the frame edge (d > 1) growth eases off so cards on wide screens stay in proportion.
 *
 * Desktop: the row spans the whole viewport width (past the frame), starting at ROW_TOP.
 * Phones (<= 820px): the middle 640u of the curve is scaled to the band width.
 */
export const ROW_TOP = 460;
const CENTER_X = 720;
const NORM = 706;
const W0 = 170; // middle card width
const GAP = 26;
const PITCH = W0 + GAP; // 196u spacing in unwarped scroll space
const COPIES = 1; // raise if a very wide screen ever shows the loop wrapping
const AUTO_SPEED = 50; // u per second, right -> left
const VELOCITY_LEFT_AFTER_1S = 0.05; // momentum decays ~95% per second
const MOBILE_SPAN = 640;
const MOBILE_X0 = CENTER_X - MOBILE_SPAN / 2;

/** Identity inside the frame (q <= 1), then eases toward 1.35 past its edges. */
const SOFT = 0.35;
const soften = (q: number) => (q <= 1 ? q : 1 + SOFT * Math.tanh((q - 1) / SOFT));

const widthAt = (d: number) => 170 + 48 * soften(d) ** 2;
const edgeHeightAt = (q: number) => 280 + 92 * soften(q) ** 2.6;
const centerYAt = (d: number) => 687 - 12 * soften(d) ** 2;

/**
 * Maps an unwarped scroll offset t to a screen offset from the centre so that the gap
 * between neighbouring cards stays 26u while they widen (dx/dt = (width(x) + gap) / pitch).
 */
const buildWarp = (maxT: number) => {
  const step = 2;
  const n = Math.ceil(maxT / step) + 2;
  const table = new Float32Array(n);
  const slope = (x: number) => (widthAt(x / NORM) + GAP) / PITCH;
  let x = 0;
  for (let i = 0; i < n; i++) {
    table[i] = x;
    x += step * slope(x + 0.5 * step * slope(x));
  }
  return (t: number) => {
    const a = Math.abs(t) / step;
    const i = Math.floor(a);
    const v = i + 1 < n ? table[i] + (table[i + 1] - table[i]) * (a - i) : table[n - 1];
    return t < 0 ? -v : v;
  };
};

/** Closed path through the points with every corner rounded by r. */
const roundedPolygon = (pts: [number, number][], r: number) => {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[(i - 1 + n) % n];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[(i + 1) % n];
    const l1 = Math.hypot(px - cx, py - cy) || 1;
    const l2 = Math.hypot(nx - cx, ny - cy) || 1;
    const r1 = Math.min(r, l1 / 2);
    const r2 = Math.min(r, l2 / 2);
    const ax = cx + ((px - cx) / l1) * r1;
    const ay = cy + ((py - cy) / l1) * r1;
    const bx = cx + ((nx - cx) / l2) * r2;
    const by = cy + ((ny - cy) / l2) * r2;
    d += `${i === 0 ? "M" : "L"}${ax.toFixed(2)} ${ay.toFixed(2)}Q${cx.toFixed(2)} ${cy.toFixed(2)} ${bx.toFixed(2)} ${by.toFixed(2)}`;
  }
  return `${d}Z`;
};

type Mapping = { uPx: number; x0: number; y0: number; yOff: number; viewW: number };

type CurvedCarouselProps = {
  items: CarouselItem[];
  /** Called with the card's category on a click (not a drag). Defaults to opening it on the Products page. */
  onSelect?: (category: string) => void;
};

const CurvedCarousel = ({ items, onSelect }: CurvedCarouselProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const navigate = useNavigate();
  const selectRef = useRef<(category: string) => void>(() => {});
  selectRef.current = onSelect ?? ((category) => navigate(`/products?category=${encodeURIComponent(category)}`));

  const cards = useMemo(() => Array.from({ length: COPIES }, () => items).flat(), [items]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const frameEl = row.closest<HTMLElement>(".ch-frame");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.matchMedia("(max-width: 820px)");
    const count = cards.length;
    const loop = count * PITCH;
    const warp = buildWarp(loop / 2 + PITCH);

    let map: Mapping = { uPx: 1, x0: 0, y0: ROW_TOP, yOff: 0, viewW: 1440 };
    const measure = () => {
      const w = row.clientWidth;
      const h = row.clientHeight;
      if (phone.matches) {
        map = { uPx: w / MOBILE_SPAN, x0: MOBILE_X0, y0: 687, yOff: h / 2, viewW: MOBILE_SPAN };
      } else {
        const uPx = (frameEl?.clientWidth || w) / 1440;
        const viewW = w / uPx;
        map = { uPx, x0: CENTER_X - viewW / 2, y0: ROW_TOP, yOff: 0, viewW };
      }
    };

    let offset = 0;
    let velocity = 0;

    const render = () => {
      const { uPx, x0, y0, yOff, viewW } = map;
      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        let t = (i * PITCH + offset) % loop;
        if (t >= loop / 2) t -= loop;
        const x = CENTER_X + warp(t);
        const d = Math.abs(x - CENTER_X) / NORM;
        const w = widthAt(d);
        const xL = x - w / 2;
        const xR = x + w / 2;
        if (xR < x0 - 4 || xL > x0 + viewW + 4) {
          el.style.visibility = "hidden";
          continue;
        }
        const hL = edgeHeightAt(Math.abs(xL - CENTER_X) / NORM);
        const hR = edgeHeightAt(Math.abs(xR - CENTER_X) / NORM);
        const H = Math.max(hL, hR);
        const wPx = w * uPx;
        const left = (xL - x0) * uPx;
        const top = (centerYAt(d) - H / 2 - y0) * uPx + yOff;
        const tl = ((H - hL) / 2) * uPx;
        const tr = ((H - hR) / 2) * uPx;
        const br = ((H + hR) / 2) * uPx;
        const bl = ((H + hL) / 2) * uPx;
        el.style.visibility = "visible";
        el.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0)`;
        el.style.width = `${wPx.toFixed(2)}px`;
        el.style.height = `${(H * uPx).toFixed(2)}px`;
        el.style.clipPath = `path("${roundedPolygon(
          [
            [0, tl],
            [wPx, tr],
            [wPx, br],
            [0, bl],
          ],
          15 * uPx,
        )}")`;
        const icon = iconRefs.current[i];
        if (icon) {
          const size = 34 * uPx;
          const inset = 14 * uPx;
          icon.style.width = icon.style.height = `${size.toFixed(2)}px`;
          icon.style.left = `${inset.toFixed(2)}px`;
          icon.style.top = `${(bl - inset - size).toFixed(2)}px`;
        }
      }
    };

    // Drag with momentum
    let dragging = false;
    let pointerId = -1;
    let lastX = 0;
    let lastT = 0;
    let moved = 0;
    let downCard: number | null = null;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastT = performance.now();
      moved = 0;
      velocity = 0;
      const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
      downCard = card ? Number(card.dataset.card) : null;
      row.setPointerCapture(e.pointerId);
      row.classList.add("is-grabbing");
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      // Follow the pointer 1:1 at the middle of the row (where the scroll-to-screen scale is 1).
      const du = dx / map.uPx;
      const dt = Math.max(8, now - lastT) / 1000;
      offset += du;
      moved += Math.abs(dx);
      velocity = Math.max(-4000, Math.min(4000, 0.7 * velocity + 0.3 * (du / dt)));
      lastX = e.clientX;
      lastT = now;
    };

    const endDrag = (e: PointerEvent, cancelled: boolean) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      row.classList.remove("is-grabbing");
      if (row.hasPointerCapture(e.pointerId)) row.releasePointerCapture(e.pointerId);
      if (performance.now() - lastT > 90) velocity = 0;
      if (!cancelled && moved < 6 && downCard !== null) {
        velocity = 0;
        selectRef.current(cards[downCard].category);
      }
    };
    const onUp = (e: PointerEvent) => endDrag(e, false);
    const onCancel = (e: PointerEvent) => endDrag(e, true);

    row.addEventListener("pointerdown", onDown);
    row.addEventListener("pointermove", onMove);
    row.addEventListener("pointerup", onUp);
    row.addEventListener("pointercancel", onCancel);

    // Time-based loop driven by a long-running Web Animations clock
    const clock = document.documentElement.animate([], { duration: 1e9 });
    let prev = Number(clock.currentTime ?? 0);
    let raf = 0;
    const frame = () => {
      const now = Number(clock.currentTime ?? 0);
      const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
      prev = now;
      if (!dragging) {
        if (!reduceMotion) offset -= AUTO_SPEED * dt;
        offset += velocity * dt;
        velocity *= Math.pow(VELOCITY_LEFT_AFTER_1S, dt);
        if (Math.abs(velocity) < 0.5) velocity = 0;
      }
      offset = ((offset % loop) + loop) % loop;
      render();
      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(row);
    if (frameEl) ro.observe(frameEl);
    measure();
    render();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clock.cancel();
      ro.disconnect();
      row.removeEventListener("pointerdown", onDown);
      row.removeEventListener("pointermove", onMove);
      row.removeEventListener("pointerup", onUp);
      row.removeEventListener("pointercancel", onCancel);
    };
  }, [cards]);

  return (
    <div ref={rowRef} className="ch-row" role="group" aria-label="Featured AYRA products">
      {cards.map((item, i) => (
        <div
          key={i}
          ref={(el) => (cardRefs.current[i] = el)}
          className="ch-card"
          data-card={i}
          title={item.alt}
          aria-hidden={i >= items.length ? true : undefined}
        >
          <div className="ch-card-media" style={{ animationDelay: `${-i * 1.7}s` }}>
            <img
              src={item.src}
              alt={i < items.length ? item.alt : ""}
              draggable={false}
              style={item.focus ? { objectPosition: item.focus } : undefined}
              ref={(img) => {
                if (img?.complete && img.naturalWidth) img.closest(".ch-card")?.classList.add("is-ready");
              }}
              onLoad={(e) => e.currentTarget.closest(".ch-card")?.classList.add("is-ready")}
            />
          </div>
          <span ref={(el) => (iconRefs.current[i] = el)} className="ch-card-icon" aria-hidden="true">
            <ArrowUpRight strokeWidth={2.2} />
          </span>
        </div>
      ))}
    </div>
  );
};

export default CurvedCarousel;
