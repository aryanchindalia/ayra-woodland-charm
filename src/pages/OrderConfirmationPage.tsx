import { Link, useParams } from "react-router-dom";
import { CheckCircle2, MessageCircle } from "lucide-react";
import OrderSummary from "@/components/shop/OrderSummary";
import OrderTimeline from "@/components/shop/OrderTimeline";
import { formatDateTime } from "@/shop/pricing";
import { useShop } from "@/shop/backend";
import { getWhatsAppGeneral } from "@/data/products";

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const orders = useShop((s) => s.orders);
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="container mx-auto px-4 pb-24 pt-32 text-center">
        <h1 className="font-heading text-3xl font-bold">Order not found</h1>
        <p className="mt-3 text-muted-foreground">Check the order number, or look it up on the tracking page.</p>
        <Link to="/track" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
          Track an order
        </Link>
      </div>
    );
  }

  const c = order.customer;

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="flex flex-col items-center text-center">
          <CheckCircle2 className="h-14 w-14 text-[hsl(142,60%,35%)]" />
          <h1 className="mt-4 font-heading text-3xl font-bold md:text-5xl">Thank you, {c.name.split(" ")[0]}!</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Your order is confirmed. We've sent the details to <span className="text-foreground">{c.email}</span> and will message you on
            WhatsApp when it ships.
          </p>
          <p className="mt-5 rounded-full bg-card px-5 py-2 text-sm">
            Order number <span className="font-semibold tabular-nums">{order.id}</span>
          </p>
          {order.payment.demo && (
            <p className="mt-3 text-xs text-amber-800">Demo order: no real payment was taken and no email or WhatsApp message was sent.</p>
          )}
        </div>

        <div className="mt-12 rounded-lg border border-border p-6 md:p-8">
          <OrderTimeline order={order} />
        </div>

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_380px]">
          <div className="grid content-start gap-8 text-sm">
            <section>
              <h2 className="font-heading text-lg font-semibold">Delivering to</h2>
              <address className="mt-3 not-italic leading-relaxed text-muted-foreground">
                <span className="text-foreground">{c.name}</span>
                <br />
                {c.line1}
                {c.line2 && (
                  <>
                    <br />
                    {c.line2}
                  </>
                )}
                <br />
                {c.city}, {c.state} {c.pincode}
                <br />
                {c.phone}
              </address>
            </section>
            {order.company && (
              <section>
                <h2 className="font-heading text-lg font-semibold">Invoice to</h2>
                <p className="mt-3 text-muted-foreground">
                  {order.company.name}
                  {order.company.gstin && <> · GSTIN {order.company.gstin}</>}
                </p>
              </section>
            )}
            <section>
              <h2 className="font-heading text-lg font-semibold">Payment</h2>
              <p className="mt-3 text-muted-foreground">
                Paid online via Razorpay · {formatDateTime(order.createdAt)}
                {order.payment.reference && (
                  <>
                    <br />
                    Reference {order.payment.reference}
                  </>
                )}
              </p>
            </section>
            <div className="flex flex-wrap gap-3">
              <Link to="/products#catalogue" className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">
                Continue shopping
              </Link>
              <a
                href={getWhatsAppGeneral()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-6 text-sm font-medium"
              >
                <MessageCircle size={16} /> Questions? WhatsApp us
              </a>
            </div>
          </div>

          <OrderSummary
            lines={order.lines.map((l, i) => ({ key: `${l.productId}-${i}`, name: l.name, image: l.image, qty: l.qty, lineTotal: l.price * l.qty }))}
            totals={order}
            couponCode={order.couponCode}
          />
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
