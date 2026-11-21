import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import aboutImage from "@/assets/crafts.png";
import { getWhatsAppGeneral } from "@/data/products";
import TrademarkMark from "@/components/TrademarkMark";
import StudioScroll from "@/components/home/StudioScroll";

const HomePage = () => {
  return (
    <div>
      <StudioScroll />

      {/* About Preview */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img src={aboutImage} alt="Artisan craftsmanship" className="w-full aspect-[4/3] object-cover rounded" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Our Story</p>
              <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                About{" "}
                <span className="inline-flex items-start">
                  AYRA – The Wooden Studio
                  <TrademarkMark />
                </span>
              </h2>
              <p className="font-body text-muted-foreground leading-relaxed mb-4">
                <span className="inline-flex items-start">
                  AYRA
                </span>{" "}
                is a premium destination for handcrafted wooden products designed with elegance, durability, and natural beauty.
              </p>
              <p className="font-body text-muted-foreground leading-relaxed mb-8">
                Our skilled artisans create high-quality wooden products ranging from kitchen accessories and trays to decorative pieces and organizers. Each item celebrates the natural textures and grains of wood.
              </p>
              <Button variant="outline" size="lg" asChild>
                <Link to="/about">Learn More</Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Get in Touch</p>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">
              Ready to Order?
            </h2>
            <p className="font-body text-muted-foreground max-w-lg mx-auto mb-10">
              Browse our products and order directly via WhatsApp. We deliver across India.
            </p>
            <Button variant="whatsapp" size="xl" asChild>
              <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} />
                Chat with us on WhatsApp
              </a>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
