import { Link } from "react-router-dom";
import { Check, ChevronRight, MessageCircle, ShoppingBag } from "lucide-react";
import { getWhatsAppLink } from "@/data/products";
import type { ShopProduct } from "@/shop/catalog";
import { useCart } from "@/shop/cart";
import { formatINR } from "@/shop/pricing";

type ProductCardProps = { product: ShopProduct };

/** Marketplace-style product tile: photo, name, material, price and one clear action. */
const ProductCard = ({ product }: ProductCardProps) => {
  const { add, lines } = useCart();
  const href = `/products/${product.slug}`;
  const inCart = lines.filter((l) => l.product.id === product.id).reduce((n, l) => n + l.qty, 0);
  const hasOptions = product.options.length > 1;
  const soldOut = product.price != null && product.stock === 0;
  const lowStock = product.stock != null && product.stock > 0 && product.stock <= 5;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[hsl(30_20%_88%)] bg-white transition-shadow duration-300 hover:shadow-[0_10px_30px_-14px_rgba(59,39,24,0.35)]">
      <Link to={href} className="relative block aspect-square overflow-hidden bg-[hsl(35_25%_93%)]" aria-label={product.name}>
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          loading="lazy"
          decoding="async"
        />
        {(soldOut || lowStock) && (
          <span
            className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-medium shadow-sm ${
              soldOut ? "bg-stone-800 text-white" : "bg-white text-[hsl(25_60%_35%)]"
            }`}
          >
            {soldOut ? "Sold out" : `Only ${product.stock} left`}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <Link
          to={href}
          className="line-clamp-2 min-h-[2.6em] text-sm font-medium leading-[1.3] text-foreground decoration-1 underline-offset-2 hover:underline sm:text-[15px]"
        >
          {product.name}
        </Link>
        <p className="mt-1 truncate text-xs text-muted-foreground">{product.material}</p>

        <div className="mt-auto pt-3">
          {product.price != null ? (
            <p className="flex items-baseline gap-1.5">
              {hasOptions && <span className="text-xs text-muted-foreground">From</span>}
              <span className="text-base font-semibold tabular-nums text-foreground sm:text-lg">{formatINR(product.price)}</span>
              <span className="text-[11px] text-muted-foreground">incl. GST</span>
            </p>
          ) : (
            <p className="text-sm font-medium text-muted-foreground sm:py-0.5">Price on request</p>
          )}

          {product.purchasable && hasOptions ? (
            <Link
              to={href}
              className={`mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1 rounded-full text-[13px] font-medium transition-colors ${
                inCart
                  ? "bg-primary text-primary-foreground hover:bg-walnut-light"
                  : "border border-primary/80 text-primary hover:bg-primary hover:text-primary-foreground"
              }`}
            >
              {inCart ? (
                <>
                  <Check size={15} /> In cart · {inCart}
                </>
              ) : (
                <>
                  Choose {product.optionName.toLowerCase()} <ChevronRight size={15} />
                </>
              )}
            </Link>
          ) : product.purchasable ? (
            <button
              type="button"
              onClick={() => add(product.id)}
              className={`mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-[13px] font-medium transition-colors ${
                inCart
                  ? "bg-primary text-primary-foreground hover:bg-walnut-light"
                  : "border border-primary/80 text-primary hover:bg-primary hover:text-primary-foreground"
              }`}
              aria-label={inCart ? `Add another ${product.name} (${inCart} in cart)` : `Add ${product.name} to cart`}
            >
              {inCart ? (
                <>
                  <Check size={15} /> In cart · {inCart}
                </>
              ) : (
                <>
                  <ShoppingBag size={15} /> Add to cart
                </>
              )}
            </button>
          ) : (
            <a
              href={getWhatsAppLink(product.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[hsl(142,45%,38%)] text-[13px] font-medium text-[hsl(142,60%,26%)] transition-colors hover:bg-[hsl(142,60%,32%)] hover:text-white"
            >
              <MessageCircle size={15} /> {soldOut ? "Ask when it's back" : "Get a quote"}
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
