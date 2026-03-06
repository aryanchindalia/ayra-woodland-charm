import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import productKitchen from "@/assets/product-kitchen.jpg";
import productTrays from "@/assets/product-trays.jpg";
import productDecor from "@/assets/product-decor.jpg";
import productOrganizers from "@/assets/product-organizers.jpg";
import productPrinted from "@/assets/product-printed.jpg";
import productTraditional from "@/assets/product-traditional.jpg";
import productBar from "@/assets/product-bar.jpg";
import productUtility from "@/assets/product-utility.jpg";
import heroWooden from "@/assets/hero-wooden.jpg";
import aboutCraftsmanship from "@/assets/about-craftsmanship.jpg";

const galleryImages = [
  { src: heroWooden, label: "Premium Collection" },
  { src: productKitchen, label: "Kitchen Essentials" },
  { src: productTrays, label: "Serving Trays" },
  { src: productDecor, label: "Home Decor" },
  { src: productOrganizers, label: "Organizers" },
  { src: productPrinted, label: "Printed Trays" },
  { src: productTraditional, label: "Traditional Series" },
  { src: productBar, label: "Bar Accessories" },
  { src: productUtility, label: "Utility Products" },
  { src: aboutCraftsmanship, label: "Craftsmanship" },
];

const GalleryPage = () => {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="pt-20 md:pt-24">
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Visual Stories</p>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-foreground">Gallery</h1>
          </div>

          <div className="columns-2 md:columns-3 gap-4 space-y-4">
            {galleryImages.map((img, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="break-inside-avoid group cursor-pointer overflow-hidden rounded"
                onClick={() => setSelected(img.src)}
              >
                <div className="relative overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.label}
                    className="w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/30 transition-colors duration-300 flex items-end">
                    <p className="font-body text-xs tracking-[0.15em] uppercase text-cream p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {img.label}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/90 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setSelected(null)}
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={selected}
              alt="Gallery preview"
              className="max-w-full max-h-[90vh] object-contain rounded"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GalleryPage;
