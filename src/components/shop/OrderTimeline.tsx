import { Check, Package, PackageCheck, Truck, XCircle } from "lucide-react";
import type { Order, OrderStatus } from "@/shop/backend";
import { formatDate } from "@/shop/pricing";

const STEPS: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: "placed", label: "Order placed", icon: Check },
  { status: "packed", label: "Packed", icon: Package },
  { status: "shipped", label: "Shipped", icon: Truck },
  { status: "delivered", label: "Delivered", icon: PackageCheck },
];

/** Placed → packed → shipped → delivered, with the date each step was reached. */
const OrderTimeline = ({ order }: { order: Order }) => {
  if (order.status === "cancelled") {
    const at = order.history.find((h) => h.status === "cancelled")?.at;
    return (
      <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
        <XCircle className="h-5 w-5 shrink-0 text-destructive" />
        <div>
          <p className="font-medium">This order was cancelled{at ? ` on ${formatDate(at)}` : ""}.</p>
          <p className="text-muted-foreground">If you paid online, the refund goes back to your original payment method.</p>
        </div>
      </div>
    );
  }

  const reached = STEPS.findIndex((s) => s.status === order.status);

  return (
    <ol className="grid grid-cols-4">
      {STEPS.map((step, i) => {
        const done = i <= reached;
        const at = order.history.filter((h) => h.status === step.status).at(-1)?.at;
        const Icon = step.icon;
        return (
          <li key={step.status} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2 ${i <= reached ? "bg-primary" : "bg-border"}`}
              />
            )}
            <span
              className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground"
              }`}
            >
              <Icon size={17} />
            </span>
            <span className={`mt-2 text-xs font-medium sm:text-sm ${done ? "" : "text-muted-foreground"}`}>{step.label}</span>
            {done && at && <span className="mt-0.5 text-[11px] text-muted-foreground">{formatDate(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
};

export default OrderTimeline;
