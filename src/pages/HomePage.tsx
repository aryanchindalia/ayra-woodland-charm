import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import heroImage from "@/assets/hero-wooden.jpg";
import aboutImage from "@/assets/about-craftsmanship.jpg";
import productKitchen from "@/assets/product-kitchen.jpg";
import productTrays from "@/assets/product-trays.jpg";
import productDecor from "@/assets/product-decor.jpg";
import productOrganizers from "@/assets/product-organizers.jpg";
import productUtility from "@/assets/product-utility.jpg";
import productBar from "@/assets/product-bar.jpg";
import productPrinted from "@/assets/product-printed.jpg";
import productTraditional from "@/assets/product-traditional.jpg";
import { getWhatsAppGeneral } from "@/data/products";

const categoryCards = [
  { name: "Kitchen Essentials", image: productKitchen },
  { name: "Wooden Trays", image: productTrays },
  { name: "Home Decor", image: productDecor },
  { name: "Organizers", image: productOrganizers },
  { name: "Utility Products", image: productUtility },
  { name: "Bar Accessories", image: productBar },
  { name: "Printed Series Trays", image: productPrinted },
  { name: "Traditional Series Trays", image: productTraditional },
];

const HomePage = () => {
  return (
    <div>
      {/* Hero */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="AYRA wooden products" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-foreground/50" />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="font-body text-xs tracking-[0.4em] uppercase text-cream/80 mb-6"
          >
            AYRA – The Wooden Studio
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold text-cream leading-tight mb-6"
          >
            Handcrafted Wooden Creations for Modern Living
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="font-body text-base md:text-lg text-cream/80 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Experience the warmth and beauty of handcrafted wood with AYRA. Premium wooden home decor, kitchenware, and lifestyle accessories crafted with timeless artistry.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button variant="copper" size="xl" asChild>
              <Link to="/products">Explore Products</Link>
            </Button>
            <Button variant="heroOutline" size="xl" asChild className="border-cream/60 text-cream hover:bg-cream hover:text-foreground">
              <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} />
                Order on WhatsApp
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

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
                About AYRA – The Wooden Studio
              </h2>
              <p className="font-body text-muted-foreground leading-relaxed mb-4">
                AYRA is a premium destination for handcrafted wooden products designed with elegance, durability, and natural beauty.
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

      {/* Categories */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Explore</p>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground">Our Collections</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categoryCards.map((cat, i) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Link
                  to={`/products?category=${encodeURIComponent(cat.name)}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-foreground/40 group-hover:bg-foreground/50 transition-colors duration-300" />
                  <div className="absolute inset-0 flex items-end p-4 md:p-6">
                    <h3 className="font-heading text-lg md:text-xl font-semibold text-cream">{cat.name}</h3>
                  </div>
                </Link>
              </motion.div>
            ))}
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
              Browse our collection and order directly via WhatsApp. We deliver across India.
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
