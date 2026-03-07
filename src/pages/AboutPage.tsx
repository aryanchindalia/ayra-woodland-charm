import { motion } from "framer-motion";
import aboutImage from "@/assets/crafts.png";
import heroWooden from "@/assets/hero-about-shared.png";
import { Leaf, Hammer, TreePine, Gem } from "lucide-react";
import TrademarkMark from "@/components/TrademarkMark";

const values = [
  { icon: Hammer, title: "Handcrafted", text: "Each product is made by skilled artisans with meticulous attention to detail." },
  { icon: Leaf, title: "Sustainable", text: "We responsibly source wood ensuring sustainability with traditional craftsmanship." },
  { icon: TreePine, title: "Natural Wood", text: "Premium Sheesham, Pine, and Mango wood selected for beauty and durability." },
  { icon: Gem, title: "Elegant Design", text: "Functional and elegant designs that blend tradition with modern aesthetics." },
];

const AboutPage = () => {
  return (
    <div className="pt-20 md:pt-24">
      {/* Hero */}
      <section className="relative h-[50vh] md:h-[60vh] flex items-center justify-center overflow-hidden">
        <img src={heroWooden} alt="AYRA™ products" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-foreground/50" />
        <div className="relative z-10 text-center px-4">
          <h1 className="font-heading text-4xl md:text-6xl font-bold text-cream">
            About{" "}
            <span className="inline-flex items-start">
              AYRA
              <TrademarkMark />
            </span>
          </h1>
        </div>
      </section>

      {/* Story */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img src={aboutImage} alt="Craftsmanship" className="w-full aspect-[4/3] object-cover rounded" />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Our Story</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6">
                <span className="inline-flex items-start">
                  AYRA
                  <TrademarkMark />
                </span>{" "}
                The Wooden Studio
              </h2>
              <div className="space-y-4 font-body text-muted-foreground leading-relaxed">
                <p>
                  <span className="inline-flex items-start">
                    AYRA
                  </span>{" "}
                  is a premium destination for handcrafted wooden products designed with elegance, durability, and natural beauty.
                </p>
                <p>Our skilled artisans create high-quality wooden products ranging from kitchen accessories and trays to decorative pieces and organizers.</p>
                <p>Each item celebrates the natural textures and grains of wood while ensuring functionality for everyday living.</p>
                <p>We responsibly source wood and ensure each product blends sustainability with traditional craftsmanship.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">What We Stand For</p>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center p-6"
              >
                <v.icon size={32} className="mx-auto mb-4 text-copper" />
                <h3 className="font-heading text-xl font-semibold text-foreground mb-2">{v.title}</h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed">{v.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
