import type { KeyboardEvent } from "react";
import { MessageCircle } from "lucide-react";
import { type Product, getWhatsAppLink } from "@/data/products";
import { motion } from "framer-motion";

type ProductCardProps = {
  product: Product;
  onPreview?: (product: Product) => void;
};

const ProductCard = ({ product, onPreview }: ProductCardProps) => {
  const handlePreview = () => {
    onPreview?.(product);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onPreview) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePreview();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      role={onPreview ? "button" : undefined}
      tabIndex={onPreview ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onClick={onPreview ? handlePreview : undefined}
      className={`group bg-card rounded overflow-hidden ${
        onPreview ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-copper/50 focus:ring-offset-2" : ""
      }`}
    >
      <div className="aspect-square overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
      </div>
      <div className="p-5">
        <p className="font-body text-[10px] tracking-[0.2em] uppercase text-copper mb-2">
          {product.material}
        </p>
        <h3 className="font-heading text-xl font-semibold text-foreground mb-2 leading-tight">
          {product.name}
        </h3>
        <p className="font-body text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-2">
          {product.description}
        </p>
        <a
          href={getWhatsAppLink(product.name)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className="inline-flex items-center gap-2 bg-[hsl(142,70%,35%)] text-[hsl(0,0%,100%)] px-5 py-2.5 text-xs tracking-[0.15em] uppercase font-body font-medium transition-all duration-300 hover:bg-[hsl(142,70%,30%)] rounded-sm"
        >
          <MessageCircle size={14} />
          Order on WhatsApp
        </a>
      </div>
    </motion.div>
  );
};

export default ProductCard;
