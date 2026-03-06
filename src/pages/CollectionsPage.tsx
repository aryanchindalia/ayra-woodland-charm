import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import productTraditional from "@/assets/product-traditional.jpg";
import productPrinted from "@/assets/product-printed.jpg";
import heroWooden from "@/assets/hero-wooden.jpg";

const collections = [
  { name: "Traditional Series", description: "Heritage Rajasthani prints on premium wood", image: productTraditional, category: "Traditional Series" },
  { name: "Printed Series", description: "Vibrant decorative prints on handcrafted wood", image: productPrinted, category: "Printed Series" },
  { name: "Premium Wooden Essentials", description: "Timeless handcrafted pieces for everyday living", image: heroWooden, category: "All" },
];

const CollectionsPage = () => {
  return (
    <div className="pt-20 md:pt-24">
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Curated</p>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-foreground">Collections</h1>
          </div>

          <div className="space-y-20">
            {collections.map((col, i) => (
              <motion.div
                key={col.name}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className={`grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center ${i % 2 === 1 ? "md:direction-rtl" : ""}`}
              >
                <div className={i % 2 === 1 ? "md:order-2" : ""}>
                  <Link to={`/products?category=${encodeURIComponent(col.category)}`} className="block overflow-hidden rounded group">
                    <img src={col.image} alt={col.name} className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105" />
                  </Link>
                </div>
                <div className={i % 2 === 1 ? "md:order-1" : ""}>
                  <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">{col.name}</h2>
                  <p className="font-body text-muted-foreground leading-relaxed mb-6">{col.description}</p>
                  <Link
                    to={`/products?category=${encodeURIComponent(col.category)}`}
                    className="font-body text-xs tracking-[0.2em] uppercase text-copper hover:text-foreground transition-colors border-b border-copper pb-1"
                  >
                    View Collection →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CollectionsPage;
