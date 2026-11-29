import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import OrderTimeline from "@/components/shop/OrderTimeline";
import { formatDateTime } from "@/shop/pricing";
import { useShop, type Order } from "@/shop/backend";
import { formatINR } from "@/shop/pricing";
import { getWhatsAppGeneral } from "@/data/products";

const digits = (value: string) => value.replace(/\D/g, "").slice(-10);

function matches(order: Order, contact: string) {
  const c = contact.trim().toLowerCase();
  if (!c) return false;
  if (c.includes("@")) return order.customer.email.toLowerCase() === c;
  return digits(c).length === 10 && order.customer.phone === digits(c);
}

const TrackOrderPage = () => {
  const orders = useShop((s) => s.orders);
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState(params.get("order") ?? "");
  const [contact, setContact] = useState("");
  const [lookedUp, setLookedUp] = useState<{ id: string; contact: string }>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setLookedUp({ id: orderId.trim().toUpperCase(), contact });
  };

  const order = lookedUp ? orders.find((o) => o.id === lookedUp.id && matches(o, lookedUp.contact)) : undefined;

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto max-w-3xl px-4">
        <h1 className="font-heading text-3xl font-bold md:text-5xl">Track your order</h1>
        <p className="mt-3 text-muted-foreground">Enter the order number from your confirmation and the mobile number or email you ordered with.</p>

        <form onSubmit={submit} className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            className="h-12 rounded-md border border-input bg-white px-4 text-sm uppercase outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            placeholder="Order number, e.g. AYRA-261130-1234"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            required
          />
          <input
            className="h-12 rounded-md border border-input bg-white px-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            placeholder="Mobile number or email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
          />
          <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">
            <Search size={16} /> Track
          </button>
        </form>

        {lookedUp && !order && (
          <p className="mt-8 rounded-md bg-card px-4 py-3 text-sm">
            We couldn't find an order with those details. Check the order number, or{" "}
            <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer" className="underline">
              message us on WhatsApp
            </a>
            .
          </p>
        )}

        {order && (
          <div className="mt-10 grid gap-8 rounded-lg border border-border p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-xl font-semibold tabular-nums">{order.id}</h2>
              <span className="text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</span>
            </div>
            <OrderTimeline order={order} />
            {order.status === "shipped" && (order.courier || order.trackingNumber) && (
              <p className="rounded-md bg-card px-4 py-3 text-sm">
                Shipped with <span className="font-medium">{order.courier || "our courier partner"}</span>
                {order.trackingNumber && (
                  <>
                    {" "}· tracking number <span className="font-medium tabular-nums">{order.trackingNumber}</span>
                  </>
                )}
              </p>
            )}
            <ul className="grid gap-3 border-t border-border pt-6 text-sm">
              {order.lines.map((l, i) => (
                <li key={`${l.productId}-${i}`} className="flex items-center gap-3">
                  <img src={l.image} alt="" className="h-12 w-12 rounded object-cover" />
                  <span className="flex-1">
                    {l.name} <span className="text-muted-foreground">× {l.qty}</span>
                  </span>
                  <span className="tabular-nums">{formatINR(l.price * l.qty)}</span>
                </li>
              ))}
              <li className="flex justify-between border-t border-border pt-3 font-semibold">
                <span>Total paid</span>
                <span className="tabular-nums">{formatINR(order.total)}</span>
              </li>
            </ul>
          </div>
        )}

        <p className="mt-10 text-sm text-muted-foreground">
          Need help with an order? Read our <Link to="/policies/shipping" className="underline">shipping</Link> and{" "}
          <Link to="/policies/refund" className="underline">returns</Link> policies, or{" "}
          <a href={getWhatsAppGeneral()} target="_blank" rel="noopener noreferrer" className="underline">
            chat with us
          </a>
          .
        </p>
      </div>
    </div>
  );
};

export default TrackOrderPage;
