import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ShoppingBag, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/hero/logo-tight.png";
import { getWhatsAppQuoteLink } from "@/data/products";
import { useCart } from "@/shop/cart";
import "./SiteHeader.css";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Products", path: "/products" },
  { label: "Gallery", path: "/gallery" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

/**
 * Site-wide header: logo, centred links, "Catalogue" and "Get a Quote" pills.
 * Transparent at the top of a page, solid once scrolled, and a light version over the dark
 * home studio scene (which reports itself through the "ayra:navtone" event).
 */
const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState<"dark" | "light">(() => (location.pathname === "/" ? "dark" : "light"));
  const quoteLink = getWhatsAppQuoteLink();
  const cart = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onTone = (event: Event) => setTone((event as CustomEvent<"dark" | "light">).detail);
    window.addEventListener("ayra:navtone", onTone);
    return () => window.removeEventListener("ayra:navtone", onTone);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  const overlay = location.pathname === "/" && tone === "dark" && !open;
  const solid = !overlay && (scrolled || open);

  const handleCatalogue = (event: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    if (location.pathname !== "/products") return;
    event.preventDefault();
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className={`site-header${overlay ? " is-overlay" : ""}${solid ? " is-solid" : ""}`}>
      <div className="site-header-inner">
        <Link to="/" className="site-logo">
          <img src={logo} alt="AYRA™ – The Wooden Studio" />
        </Link>

        <nav className="site-nav" aria-label="Main">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={isActive(link.path) ? "is-active" : undefined}
              aria-current={isActive(link.path) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-actions">
          <Link to="/products#catalogue" onClick={handleCatalogue} className="site-pill site-pill--light">
            Catalogue
          </Link>
          <a href={quoteLink} target="_blank" rel="noopener noreferrer" className="site-pill site-pill--dark">
            Get a Quote
          </a>
          <button
            type="button"
            className="site-cart"
            onClick={() => cart.setOpen(true)}
            aria-label={`Open cart, ${cart.count} item${cart.count === 1 ? "" : "s"}`}
          >
            <ShoppingBag size={20} />
            {cart.count > 0 && <span className="site-cart-count">{cart.count > 99 ? "99+" : cart.count}</span>}
          </button>
          <button
            type="button"
            className="site-menu-btn"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="site-mobile-menu"
          >
            <div className="site-mobile-menu-inner">
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} className={isActive(link.path) ? "is-active" : undefined}>
                  {link.label}
                </Link>
              ))}
              <Link to="/products#catalogue" onClick={handleCatalogue}>
                Catalogue
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
