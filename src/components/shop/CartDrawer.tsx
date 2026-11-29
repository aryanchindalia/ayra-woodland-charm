import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import QuantityStepper from "./QuantityStepper";
import { useCart } from "@/shop/cart";
import { formatINR } from "@/shop/pricing";
import { ONLINE_PAYMENTS } from "@/shop/config";

const CartDrawer = () => {
  const { lines, count, subtotal, isOpen, setOpen, setQty, remove } = useCart();
  const navigate = useNavigate();

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5 text-left">
          <SheetTitle className="font-heading text-xl">Your cart</SheetTitle>
          <SheetDescription>{count ? `${count} item${count > 1 ? "s" : ""}` : "Nothing here yet"}</SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Your cart is empty. Add a handcrafted piece to get started.</p>
            <button type="button" onClick={() => go("/products#catalogue")} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
              Browse products
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {lines.map(({ key, product, variant, unitPrice, qty, lineTotal }) => (
                <li key={key} className="flex gap-4 py-5">
                  <Link to={`/products/${product.slug}`} onClick={() => setOpen(false)} className="shrink-0">
                    <img src={product.image} alt={product.name} className="h-20 w-20 rounded-md object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/products/${product.slug}`} onClick={() => setOpen(false)} className="text-sm font-medium leading-snug hover:underline">
                        {product.name}
                        {variant && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{product.optionName}: {variant.label}{variant.note ? ` (${variant.note})` : ""}</span>}
                      </Link>
                      <span className="shrink-0 text-sm font-medium tabular-nums">{formatINR(lineTotal)}</span>
                    </div>
                    <span className="mt-0.5 text-xs text-muted-foreground">{formatINR(unitPrice)} each</span>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QuantityStepper size="sm" value={qty} max={product.stock ?? 99} onChange={(q) => setQty(key, q)} />
                      <button type="button" onClick={() => remove(key)} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border bg-card/60 px-6 py-5">
              <div className="flex items-center justify-between text-base font-medium">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {ONLINE_PAYMENTS ? "Prices include GST. Shipping and discount codes at checkout." : "Prices include GST. Delivery and payment are confirmed on WhatsApp."}
              </p>
              <div className="mt-4 grid gap-2">
                <button type="button" onClick={() => go("/checkout")} className="h-12 rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:bg-walnut-light">
                  {ONLINE_PAYMENTS ? "Checkout" : "Continue to order"}
                </button>
                <button type="button" onClick={() => go("/cart")} className="h-11 rounded-full border border-border text-sm font-medium transition hover:bg-white">
                  View cart
                </button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
