import { Link } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import QuantityStepper from "@/components/shop/QuantityStepper";
import OrderSummary from "@/components/shop/OrderSummary";
import { useCart } from "@/shop/cart";
import { useShop } from "@/shop/backend";
import { computeTotals, formatINR } from "@/shop/pricing";
import { ONLINE_PAYMENTS } from "@/shop/config";

const CartPage = () => {
  const { lines, subtotal, setQty, remove } = useCart();
  const settings = useShop((s) => s.settings);
  const totals = computeTotals(subtotal, undefined, settings);

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto max-w-6xl px-4">
        <h1 className="font-heading text-3xl font-bold md:text-5xl">Your cart</h1>

        {lines.length === 0 ? (
          <div className="mt-16 flex flex-col items-center gap-4 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">Your cart is empty.</p>
            <Link to="/products#catalogue" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
              Browse products
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
            <ul className="divide-y divide-border border-y border-border">
              {lines.map(({ key, product, variant, qty, lineTotal }) => (
                <li key={key} className="flex gap-5 py-6">
                  <Link to={`/products/${product.slug}`} className="shrink-0">
                    <img src={product.image} alt={product.name} className="h-28 w-28 rounded-md object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link to={`/products/${product.slug}`} className="font-medium hover:underline">{product.name}</Link>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {variant ? `${product.optionName}: ${variant.label}${variant.note ? ` (${variant.note})` : ""}` : product.material}
                        </p>
                      </div>
                      <span className="font-medium tabular-nums">{formatINR(lineTotal)}</span>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <QuantityStepper size="sm" value={qty} max={product.stock ?? 99} onChange={(q) => setQty(key, q)} />
                      <button type="button" onClick={() => remove(key)} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="lg:sticky lg:top-28 lg:self-start">
              <OrderSummary
                lines={lines.map((l) => ({ key: l.key, name: l.name, image: l.product.image, qty: l.qty, lineTotal: l.lineTotal }))}
                totals={totals}
                shippingNote={ONLINE_PAYMENTS ? undefined : "Confirmed on WhatsApp"}
              />
              <Link to="/checkout" className="mt-4 flex h-12 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:bg-walnut-light">
                {ONLINE_PAYMENTS ? "Proceed to checkout" : "Continue to order"}
              </Link>
              <Link to="/products#catalogue" className="mt-3 flex h-11 items-center justify-center rounded-full border border-border text-sm font-medium">
                Continue shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
