import { useLayoutEffect, useRef } from "react";
import { MessageCircle } from "lucide-react";
import CurvedCarousel, { type CarouselItem } from "./CurvedCarousel";
import { getWhatsAppQuoteLink } from "@/data/products";
import lampJute from "@/assets/hero/hero-lamp-jute.jpg";
import penStand from "@/assets/hero/hero-pen-stand.jpg";
import trayOval from "@/assets/hero/hero-tray-oval.jpg";
import candleStands from "@/assets/hero/hero-candle-stands.jpg";
import deskOrganizer from "@/assets/hero/hero-desk-organizer.jpg";
import lampAzure from "@/assets/hero/hero-lamp-azure.jpg";
import printedTray from "@/assets/hero/hero-printed-tray.jpg";
import incenseHolder from "@/assets/hero/hero-incense-holder.jpg";
import lampWoven from "@/assets/hero/hero-lamp-woven.jpg";
import tissueBox from "@/assets/hero/hero-tissue-box.jpg";
import lampJaali from "@/assets/hero/hero-lamp-jaali.jpg";
import trayElegant from "@/assets/hero/hero-tray-elegant.jpg";
import cupStand from "@/assets/hero/hero-cup-stand.jpg";
import storageJars from "@/assets/hero/hero-storage-jars.jpg";
import "./CraftHero.css";

const ITEMS: CarouselItem[] = [
  { src: lampJute, alt: "The Jute Junction – wooden table lamp", category: "Table Lamps" },
  { src: penStand, alt: "Slatted Sheesham wood pen stand", category: "Organizers" },
  { src: trayOval, alt: "Oval wooden tray / platter", category: "Wooden Trays" },
  { src: candleStands, alt: "Carved wooden candle stand set", category: "Home Decor" },
  { src: deskOrganizer, alt: "Sheesham wood office organizer with slots", category: "Organizers", focus: "45% 50%" },
  { src: lampAzure, alt: "The Azure Prism – wooden table lamp", category: "Table Lamps" },
  { src: printedTray, alt: "White multicolor printed wooden tray", category: "Printed Series Trays" },
  { src: cupStand, alt: "Wooden cup plate stand", category: "Organizers" },
  { src: incenseHolder, alt: "Wooden incense & dhoop holder", category: "Home Decor", focus: "35% 50%" },
  { src: lampWoven, alt: "The Woven Weaver – cane and wood table lamp", category: "Table Lamps" },
  { src: trayElegant, alt: "Elegant round Sheesham wood tray", category: "Wooden Trays" },
  { src: tissueBox, alt: "Sheesham wood tissue paper box", category: "Utility Products", focus: "60% 50%" },
  { src: lampJaali, alt: "The Jaali Jewel – wooden table lamp", category: "Table Lamps" },
  { src: storageJars, alt: "Wooden storage jars", category: "Kitchen Essentials" },
];

const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
const EASE_POP = "cubic-bezier(.34,1.56,.64,1)";

type CraftHeroProps = {
  /** Called when a product card is clicked; defaults to opening that category on the Products page. */
  onPickCategory?: (category: string) => void;
};

const CraftHero = ({ onPickCategory }: CraftHeroProps) => {
  const heroRef = useRef<HTMLElement>(null);
  const quoteLink = getWhatsAppQuoteLink();

  // One-time entrance sequence (skipped for reduced motion)
  useLayoutEffect(() => {
    const root = heroRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anims: Animation[] = [];
    const run = (
      selector: string,
      keyframes: Keyframe[],
      { delay = 0, stagger = 0, ...opts }: KeyframeAnimationOptions & { stagger?: number },
    ) => {
      root.querySelectorAll<HTMLElement | SVGElement>(selector).forEach((el, i) => {
        anims.push(el.animate(keyframes, { easing: EASE_OUT, fill: "backwards", ...opts, delay: delay + i * stagger }));
      });
    };
    const rise = (y: number, blur: number): Keyframe[] => [
      { opacity: 0, transform: `translateY(${y}px)`, filter: `blur(${blur}px)` },
      { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
    ];

    run('[data-enter="badge"]', [
      { opacity: 0, transform: "scale(.6)" },
      { opacity: 1, transform: "scale(1.06)", offset: 0.7 },
      { opacity: 1, transform: "scale(1)" },
    ], { duration: 650, delay: 280 });
    run('[data-enter="line"]', rise(44, 16), { duration: 950, delay: 420, stagger: 160 });
    run('[data-enter="sub"]', rise(24, 8), { duration: 850, delay: 800 });
    run('[data-enter="row"]', [{ opacity: 0, transform: "translateY(90px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 1200, delay: 950 });
    run('[data-enter="cta"]', [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "scale(1)" }], { duration: 750, delay: 1300, easing: EASE_POP });
    run(".ch-stroke", [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 1450, stagger: 140, easing: "ease-in-out" });
    run('[data-enter="note"]', [{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: 1550, stagger: 180 });

    return () => anims.forEach((a) => a.cancel());
  }, []);

  return (
    <section ref={heroRef} className="ch-hero" aria-label="AYRA – The Wooden Studio">
      <div className="ch-frame">
        <p className="ch-badge" data-enter="badge">
          <span className="ch-badge-dot" aria-hidden="true" />
          Handcrafted in Rajasthan · Corporate gifting
        </p>

        <h1 className="ch-title">
          <span className="ch-line ch-line--1" data-enter="line">Handcrafted Wooden Gifts</span>
          <span className="ch-line ch-line--2" data-enter="line">Your Clients Will Keep</span>
        </h1>

        <p className="ch-sub" data-enter="sub">
          <span>Desk organizers, trays, lamps and decor in Sheesham,</span>{" "}
          <span>Mango and Pine wood, made by our artisans in Rajasthan.</span>{" "}
          <span>Ask for a quote with delivery anywhere in India.</span>
        </p>

        <div className="ch-row-wrap" data-enter="row">
          <CurvedCarousel items={ITEMS} onSelect={onPickCategory} />
        </div>

        <svg className="ch-doodles" viewBox="0 0 1440 1080" aria-hidden="true">
          {/* "//" doodle */}
          <path className="ch-stroke" pathLength={1} d="M284 381 L268 418" />
          <path className="ch-stroke" pathLength={1} d="M302 381 L286 418" />
          {/* curling arrow from the note down to the cards */}
          <path
            className="ch-stroke"
            pathLength={1}
            d="M1296 428 C1328 446 1334 480 1310 496 C1292 508 1268 500 1274 482 C1280 466 1306 472 1302 494 C1298 514 1276 528 1246 534"
          />
          <path className="ch-stroke" pathLength={1} d="M1259 521 L1244 534 L1262 543" />
        </svg>

        <p className="ch-note ch-note--seen" data-enter="note">
          Gifts that
          <br />
          stay on desks
        </p>

        <div className="ch-cta">
          <a className="ch-cta-ring" href={quoteLink} target="_blank" rel="noopener noreferrer" data-enter="cta">
            <span className="ch-cta-pill">
              <MessageCircle aria-hidden="true" />
              Get a Quote
            </span>
          </a>
          <p className="ch-note ch-note--free" data-enter="note">
            Free quote
          </p>
          <svg className="ch-cta-arrow" viewBox="0 0 80 50" aria-hidden="true">
            <path className="ch-stroke" pathLength={1} d="M6 40 C14 20 38 10 70 22" />
            <path className="ch-stroke" pathLength={1} d="M59 13 L71 22 L59 30" />
          </svg>
        </div>
      </div>
    </section>
  );
};

export default CraftHero;
