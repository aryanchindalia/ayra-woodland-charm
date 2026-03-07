import { Link } from "react-router-dom";
import { Instagram, Mail, MessageCircle } from "lucide-react";
import { getWhatsAppGeneral } from "@/data/products";
import TrademarkMark from "@/components/TrademarkMark";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <h3 className="font-heading text-3xl font-bold mb-2">
              <span className="inline-flex items-start">
                AYRA
                <TrademarkMark />
              </span>
            </h3>
            <p className="font-body text-xs tracking-[0.3em] uppercase mb-4 opacity-70">
              The Wooden Studio
            </p>
            <p className="font-body text-sm opacity-70 leading-relaxed">
              Handcrafted wooden products designed with elegance, durability, and natural beauty.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-heading text-xl mb-4">Navigation</h4>
            <div className="flex flex-col gap-2">
              {["Home", "Products", "Gallery", "About", "Contact"].map((item) => (
                <Link
                  key={item}
                  to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
                  className="font-body text-sm opacity-70 hover:opacity-100 transition-opacity"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-heading text-xl mb-4">Connect</h4>
            <div className="flex gap-4">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                <Instagram size={20} />
              </a>
              <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                <MessageCircle size={20} />
              </a>
              <a href="mailto:ayrathewoodenstudio@gmail.com" className="opacity-70 hover:opacity-100 transition-opacity">
                <Mail size={20} />
              </a>
            </div>
            <p className="font-body text-sm opacity-70 mt-4">ayrathewoodenstudio@gmail.com</p>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-12 pt-8 text-center">
          <p className="font-body text-xs opacity-50">
            © {new Date().getFullYear()}{" "}
            <span className="inline-flex items-start">
              AYRA – The Wooden Studio
              <TrademarkMark />
            </span>
            . All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
