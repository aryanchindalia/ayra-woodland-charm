import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { MessageCircle, ZoomIn, ZoomOut } from "lucide-react";
import { products, categories, getWhatsAppLink, type Product } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import { motion } from "framer-motion";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import CraftHero from "@/components/hero/CraftHero";

const scrollToCatalogue = () =>
  requestAnimationFrame(() =>
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" }),
  );

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");
  // Read from the URL so a card click in the hero (or a shared link) updates the filter.
  const activeCategory = requestedCategory && categories.includes(requestedCategory) ? requestedCategory : "All";
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const location = useLocation();

  // The header's "Catalogue" link lands here as /products#catalogue.
  useEffect(() => {
    if (location.hash === "#catalogue") scrollToCatalogue();
  }, [location.hash, location.key]);
  const [zoomLevel, setZoomLevel] = useState(1);

  const allProductsOrdered = [
    ...products.filter((p) => p.category !== "Table Lamps"),
    ...products.filter((p) => p.category === "Table Lamps"),
  ];
  const filtered = activeCategory === "All" ? allProductsOrdered : products.filter((p) => p.category === activeCategory);

  const openProductPreview = (product: Product) => {
    setSelectedProduct(product);
    setZoomLevel(1);
  };

  const handlePreviewOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedProduct(null);
      setZoomLevel(1);
    }
  };

  const zoomIn = () => {
    setZoomLevel((prev) => Math.min(2.5, prev + 0.25));
  };

  const zoomOut = () => {
    setZoomLevel((prev) => Math.max(1, prev - 0.25));
  };

  const toggleZoom = () => {
    setZoomLevel((prev) => (prev > 1 ? 1 : 1.75));
  };

  const handleCategory = (cat: string) => {
    if (cat === "All") {
      setSearchParams({}, { preventScrollReset: true });
    } else {
      setSearchParams({ category: cat }, { preventScrollReset: true });
    }
  };

  const pickFromHero = (cat: string) => {
    handleCategory(cat);
    scrollToCatalogue();
  };

  return (
    <div>
      <CraftHero onPickCategory={pickFromHero} />

      <section id="catalogue" className="py-16 md:py-24 scroll-mt-16 md:scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-copper mb-4">Shop</p>
            <h2 className="font-heading text-4xl md:text-6xl font-bold text-foreground">Our Products</h2>
          </div>

          {/* Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategory(cat)}
                className={`font-body text-xs tracking-[0.1em] uppercase px-4 py-2 rounded-sm transition-all duration-300 ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} onPreview={openProductPreview} />
            ))}
          </motion.div>

          <Dialog open={Boolean(selectedProduct)} onOpenChange={handlePreviewOpenChange}>
            <DialogContent className="max-w-5xl p-0 border-0 bg-transparent shadow-none">
              {selectedProduct && (
                <div className="overflow-hidden rounded-lg bg-card">
                  <div className="relative max-h-[62vh] overflow-auto bg-muted/30">
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-auto object-contain transition-transform duration-300 cursor-zoom-in"
                      style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
                      onClick={toggleZoom}
                    />
                    <div className="absolute left-4 top-4 flex items-center gap-1 rounded border border-border bg-background/90 px-2 py-1 backdrop-blur-sm">
                      <button
                        type="button"
                        onClick={zoomOut}
                        disabled={zoomLevel <= 1}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-foreground transition hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Zoom out"
                      >
                        <ZoomOut size={16} />
                      </button>
                      <span className="min-w-[3rem] text-center font-body text-xs text-foreground">{Math.round(zoomLevel * 100)}%</span>
                      <button
                        type="button"
                        onClick={zoomIn}
                        disabled={zoomLevel >= 2.5}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-foreground transition hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Zoom in"
                      >
                        <ZoomIn size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="p-6 md:p-8">
                    <p className="font-body text-[11px] tracking-[0.25em] uppercase text-copper mb-3">
                      {selectedProduct.material}
                    </p>
                    <h2 className="font-heading text-3xl md:text-4xl text-foreground mb-4 leading-tight">
                      {selectedProduct.name}
                    </h2>
                    <p className="font-body text-base md:text-lg text-muted-foreground leading-relaxed mb-8">
                      {selectedProduct.description}
                    </p>
                    <a
                      href={getWhatsAppLink(selectedProduct.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 bg-[hsl(142,70%,35%)] text-[hsl(0,0%,100%)] px-6 py-3 text-sm tracking-[0.2em] uppercase font-body font-medium transition-all duration-300 hover:bg-[hsl(142,70%,30%)] rounded-sm"
                    >
                      <MessageCircle size={18} />
                      Order on WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </div>
  );
};

export default ProductsPage;
