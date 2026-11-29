import { Link } from "react-router-dom";
import { Instagram, Mail, MessageCircle } from "lucide-react";
import logo from "@/assets/hero/logo-tight.png";
import { getWhatsAppGeneral, getWhatsAppQuoteLink } from "@/data/products";
import lampJute from "@/assets/studio/04-lamp-jute.webp";
import penStand from "@/assets/studio/02-pen-stand.webp";
import trayOval from "@/assets/studio/03-tray-oval.webp";
import candleStands from "@/assets/studio/05-candle-stands.webp";
import printedTray from "@/assets/studio/08-printed-tray.webp";
import storageJars from "@/assets/studio/14-storage-jars.webp";
import { ONLINE_PAYMENTS } from "@/shop/config";
import "./Footer.css";

const EXPLORE = [
  { label: "Home", to: "/" },
  { label: "Products", to: "/products" },
  { label: "Gallery", to: "/gallery" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const HELP = [
  // Orders come on WhatsApp until online payments are on, so tracking is only listed after that.
  ...(ONLINE_PAYMENTS ? [{ label: "Track your order", to: "/track" }] : []),
  { label: "Shipping", to: "/policies/shipping" },
  { label: "Returns & refunds", to: "/policies/refund" },
  { label: "Terms", to: "/policies/terms" },
  { label: "Privacy", to: "/policies/privacy" },
];

const SHOP = ["Table Lamps", "Wooden Trays", "Organizers", "Home Decor", "Kitchen Essentials"];

/** A strip of studio photos, each opening its category in the catalogue. */
const GALLERY = [
  { src: lampJute, label: "Table Lamps" },
  { src: penStand, label: "Organizers" },
  { src: trayOval, label: "Wooden Trays" },
  { src: candleStands, label: "Home Decor" },
  { src: printedTray, label: "Printed Series Trays" },
  { src: storageJars, label: "Kitchen Essentials" },
];

const EMAIL = "ayrathewoodenstudio@gmail.com";
const INSTAGRAM = "https://www.instagram.com/ayra_thewoodenstudio/";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="sf-inner">
        <section className="sf-cta" aria-label="Get a quote">
          <div>
            <p className="sf-eyebrow">Corporate &amp; bulk orders</p>
            <h2 className="sf-cta-title">Planning gifts for your team or clients?</h2>
          </div>
          <div className="sf-cta-actions">
            <a href={getWhatsAppQuoteLink()} target="_blank" rel="noopener noreferrer" className="sf-pill sf-pill--solid">
              <MessageCircle aria-hidden="true" />
              Get a Quote
            </a>
            <Link to="/products#catalogue" className="sf-pill sf-pill--outline">
              Browse catalogue
            </Link>
          </div>
        </section>

        <ul className="sf-gallery" aria-label="Shop by category">
          {GALLERY.map((item) => (
            <li key={item.label}>
              <Link to={`/products?category=${encodeURIComponent(item.label)}#catalogue`} className="sf-tile">
                <img src={item.src} alt="" loading="lazy" decoding="async" />
                <span>
                  {item.label} <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="sf-grid">
          <div className="sf-brand">
            <Link to="/" className="sf-logo" aria-label="AYRA™ – The Wooden Studio, home">
              <img src={logo} alt="AYRA™ – The Wooden Studio" />
            </Link>
            <p>
              Handcrafted wooden products for offices, homes and corporate gifting, made by skilled artisans in
              Rajasthan.
            </p>
            <div className="sf-social">
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="AYRA on Instagram">
                <Instagram />
              </a>
              <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
                <MessageCircle />
              </a>
              <a href={`mailto:${EMAIL}`} aria-label="Send an email">
                <Mail />
              </a>
            </div>
          </div>

          <nav className="sf-col" aria-label="Explore">
            <h3 className="sf-heading">Explore</h3>
            <ul>
              {EXPLORE.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="sf-col" aria-label="Shop by category">
            <h3 className="sf-heading">Shop</h3>
            <ul>
              {SHOP.map((category) => (
                <li key={category}>
                  <Link to={`/products?category=${encodeURIComponent(category)}#catalogue`}>{category}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="sf-col" aria-label="Help">
            <h3 className="sf-heading">Help</h3>
            <ul>
              {HELP.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="sf-col sf-contact">
            <h3 className="sf-heading">Contact</h3>
            <dl>
              <div>
                <dt>WhatsApp</dt>
                <dd>
                  <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer">
                    +91 63778 53655
                  </a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </dd>
              </div>
              <div>
                <dt>Head office</dt>
                <dd>Ganpati Plaza, near Ghantaghar, Sardarshahr 331403, Rajasthan</dd>
              </div>
              <div>
                <dt>Branch office</dt>
                <dd>Okay Plus Spaces, Malviya Nagar, Jaipur 302017, Rajasthan</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="sf-bottom">
          <p>© {year} AYRA™ – The Wooden Studio. All rights reserved.</p>
          <p>Handcrafted in Rajasthan · Delivered across India</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
