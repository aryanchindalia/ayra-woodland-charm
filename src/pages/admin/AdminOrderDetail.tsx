import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, MessageCircle, Printer } from "lucide-react";
import { toast } from "sonner";
import { ORDER_STATUSES, shop, useShop, type Order, type OrderStatus } from "@/shop/backend";
import { formatINR } from "@/shop/pricing";
import { formatDateTime } from "@/shop/pricing";
import { PageHeader, Panel, StatusBadge, adminInput, primaryButton, secondaryButton, statusLabel } from "./adminUi";

/** A ready-to-send WhatsApp update for the customer, matching the order's status. */
function customerMessage(order: Order) {
  const first = order.customer.name.split(" ")[0];
  switch (order.status) {
    case "shipped":
      return `Hi ${first}, your AYRA order ${order.id} has shipped${order.courier ? ` with ${order.courier}` : ""}${
        order.trackingNumber ? ` (tracking number ${order.trackingNumber})` : ""
      }. Track it at ${window.location.origin}/track?order=${order.id}`;
    case "delivered":
      return `Hi ${first}, your AYRA order ${order.id} has been delivered. We hope you love it! Reply here if anything isn't right.`;
    case "packed":
      return `Hi ${first}, your AYRA order ${order.id} is packed and will ship soon.`;
    case "cancelled":
      return `Hi ${first}, your AYRA order ${order.id} has been cancelled. Any payment will be refunded to your original payment method.`;
    default:
      return `Hi ${first}, thank you for your AYRA order ${order.id}. We're preparing it now.`;
  }
}

const AdminOrderDetail = () => {
  const { id } = useParams();
  const orders = useShop((s) => s.orders);
  const order = orders.find((o) => o.id === id);

  const [status, setStatus] = useState<OrderStatus>("placed");
  const [courier, setCourier] = useState("");
  const [tracking, setTracking] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!order) return;
    setStatus(order.status);
    setCourier(order.courier ?? "");
    setTracking(order.trackingNumber ?? "");
    setNote(order.internalNote ?? "");
  }, [order]);

  if (!order) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">Order not found.</p>
        <Link to="/admin/orders" className="mt-4 inline-block underline">
          Back to orders
        </Link>
      </div>
    );
  }

  const changed =
    status !== order.status || courier !== (order.courier ?? "") || tracking !== (order.trackingNumber ?? "") || note !== (order.internalNote ?? "");

  const save = async () => {
    try {
      await shop.updateOrder(order.id, {
      status,
      courier: courier.trim() || undefined,
      trackingNumber: tracking.trim() || undefined,
      internalNote: note.trim() || undefined,
      });
    } catch (e) {
      toast.error(`Couldn't save: ${(e as Error).message}`);
      return;
    }
    toast.success(status !== order.status ? `Order marked as ${statusLabel(status).toLowerCase()}` : "Order updated");
    if (status === "shipped" && !tracking.trim()) toast.message("Tip: add the courier and tracking number so the customer can follow it.");
  };

  const c = order.customer;
  const whatsapp = `https://wa.me/91${c.phone}?text=${encodeURIComponent(customerMessage(order))}`;

  return (
    <>
      <Link to="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft size={15} /> Orders
      </Link>
      <PageHeader
        title={order.id}
        description={
          <span className="flex flex-wrap items-center gap-2">
            Placed {formatDateTime(order.createdAt)} <StatusBadge status={order.status} />
            {order.payment.demo && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] text-amber-900">Demo payment</span>}
          </span>
        }
        actions={
          <>
            <a href={`/admin/invoice/${order.id}`} target="_blank" rel="noopener" className={secondaryButton}>
              <Printer size={15} /> Invoice
            </a>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
              <MessageCircle size={15} /> WhatsApp customer
            </a>
            <a href={`mailto:${c.email}?subject=${encodeURIComponent(`Your AYRA order ${order.id}`)}`} className={secondaryButton}>
              <Mail size={15} /> Email
            </a>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid content-start gap-6">
          <Panel title="Items">
            <ul className="divide-y divide-border text-sm">
              {order.lines.map((l, i) => (
                <li key={`${l.productId}-${i}`} className="flex items-center gap-3 py-3">
                  <img src={l.image} alt="" className="h-12 w-12 rounded object-cover" />
                  <span className="flex-1">
                    {l.name}
                    <span className="block text-xs text-muted-foreground">
                      {formatINR(l.price)} × {l.qty}
                    </span>
                  </span>
                  <span className="tabular-nums">{formatINR(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 grid gap-1.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatINR(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Discount {order.couponCode && `(${order.couponCode})`}</dt>
                  <dd className="tabular-nums">− {formatINR(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="tabular-nums">{order.shipping ? formatINR(order.shipping) : "Free"}</dd>
              </div>
              <div className="mt-1 flex justify-between border-t border-border pt-2 font-semibold">
                <dt>Total paid</dt>
                <dd className="tabular-nums">{formatINR(order.total)}</dd>
              </div>
            </dl>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Customer">
              <p className="text-sm leading-relaxed">
                {c.name}
                <br />
                <a href={`tel:+91${c.phone}`} className="text-muted-foreground hover:underline">
                  +91 {c.phone}
                </a>
                <br />
                <a href={`mailto:${c.email}`} className="text-muted-foreground hover:underline">
                  {c.email}
                </a>
              </p>
              {order.company && (
                <p className="mt-3 border-t border-border pt-3 text-sm">
                  {order.company.name}
                  {order.company.gstin && <span className="block text-muted-foreground">GSTIN {order.company.gstin}</span>}
                </p>
              )}
            </Panel>
            <Panel title="Ship to">
              <address className="text-sm not-italic leading-relaxed text-muted-foreground">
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
              </address>
            </Panel>
          </div>

          {order.notes && (
            <Panel title="Customer note">
              <p className="whitespace-pre-line text-sm">{order.notes}</p>
            </Panel>
          )}

          <Panel title="Payment">
            <p className="text-sm text-muted-foreground">
              Razorpay · {order.payment.status === "paid" ? "Paid" : order.payment.status}
              {order.payment.reference && <> · {order.payment.reference}</>}
            </p>
          </Panel>
        </div>

        <div className="grid content-start gap-6">
          <Panel title="Fulfilment">
            <div className="grid gap-4 text-sm">
              <label className="grid gap-1.5">
                <span className="font-medium">Status</span>
                <select className={adminInput} value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5">
                <span className="font-medium">Courier</span>
                <input className={adminInput} value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="e.g. Delhivery, Blue Dart, India Post" />
              </label>
              <label className="grid gap-1.5">
                <span className="font-medium">Tracking number</span>
                <input className={adminInput} value={tracking} onChange={(e) => setTracking(e.target.value)} />
              </label>
              <label className="grid gap-1.5">
                <span className="font-medium">Internal note</span>
                <textarea
                  className={`${adminInput} h-auto min-h-[80px] py-2`}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Only your team sees this"
                />
              </label>
              <button type="button" className={primaryButton} onClick={save} disabled={!changed}>
                Save changes
              </button>
            </div>
          </Panel>

          <Panel title="History">
            <ol className="grid gap-3 text-sm">
              {[...order.history].reverse().map((h, i) => (
                <li key={`${h.status}-${h.at}-${i}`} className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${i === 0 ? "bg-primary" : "bg-border"}`} />
                  <span>
                    {statusLabel(h.status)}
                    <span className="block text-xs text-muted-foreground">{formatDateTime(h.at)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
};

export default AdminOrderDetail;
