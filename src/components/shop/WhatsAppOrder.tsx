import { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import OrderSummary from "@/components/shop/OrderSummary";
import { WHATSAPP_NUMBER } from "@/data/products";
import type { CartLine } from "@/shop/cart";
import { formatINR, type Totals } from "@/shop/pricing";

const inputClass =
  "h-11 rounded-md border border-input bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

/** The message AYRA receives: every item with its size or style, quantity and price, plus the total. */
function orderMessage(lines: CartLine[], total: number, name: string, place: string) {
  const items = lines.map((l, i) => `${i + 1}. ${l.name} × ${l.qty} – ${formatINR(l.lineTotal)}`).join("\n");
  const who = [name.trim() && `Name: ${name.trim()}`, place.trim() && `Deliver to: ${place.trim()}`].filter(Boolean).join("\n");
  return `Hi AYRA, I'd like to order:\n${items}\n\nItems total: ${formatINR(total)} (incl. GST)${who ? `\n\n${who}` : ""}\n\nPlease confirm delivery and payment details.`;
}

/**
 * Checkout while online payments are off: the customer reviews the order and sends it to AYRA on
 * WhatsApp, where delivery and payment are confirmed.
 */
const WhatsAppOrder = ({ lines, totals }: { lines: CartLine[]; totals: Totals }) => {
  const [name, setName] = useState("");
  const [place, setPlace] = useState("");
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderMessage(lines, totals.subtotal, name, place))}`;

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto max-w-5xl px-4">
        <h1 className="font-heading text-3xl font-bold md:text-5xl">Place your order</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Online payment is coming soon. For now, send us your order on WhatsApp and we'll confirm delivery, timing and how to pay.
        </p>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="grid content-start gap-6">
            <section className="grid gap-4 rounded-lg border border-border bg-white p-6">
              <h2 className="font-heading text-xl font-semibold">Your details (optional)</h2>
              <p className="-mt-2 text-sm text-muted-foreground">Added to your WhatsApp message so we can check delivery to your area.</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium">Name</span>
                  <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </label>
                <label className="grid gap-1.5 text-sm">
                  <span className="font-medium">City and PIN code</span>
                  <input className={inputClass} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g. Jaipur 302017" />
                </label>
              </div>
            </section>

            <ol className="grid gap-3 text-sm text-muted-foreground">
              <li><span className="font-medium text-foreground">1.</span> Tap "Send order on WhatsApp": your items, sizes and total are filled in.</li>
              <li><span className="font-medium text-foreground">2.</span> We reply with delivery charges (if any) and the dispatch date.</li>
              <li><span className="font-medium text-foreground">3.</span> You pay as we agree on WhatsApp, and we pack and ship your order.</li>
            </ol>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <OrderSummary
              lines={lines.map((l) => ({ key: l.key, name: l.name, image: l.product.image, qty: l.qty, lineTotal: l.lineTotal }))}
              totals={{ ...totals, shipping: 0, total: totals.subtotal }}
              shippingNote="Confirmed on WhatsApp"
            />
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[hsl(142,70%,35%)] text-sm font-medium text-white transition hover:bg-[hsl(142,70%,30%)]"
            >
              <MessageCircle size={17} /> Send order on WhatsApp
            </a>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              See our <Link to="/policies/shipping" className="underline">shipping</Link> and <Link to="/policies/refund" className="underline">returns</Link> policies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppOrder;
