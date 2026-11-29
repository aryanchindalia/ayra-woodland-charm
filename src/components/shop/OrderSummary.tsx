import type { ReactNode } from "react";
import { formatINR, type Totals } from "@/shop/pricing";

type SummaryLine = { key: string; name: string; image: string; qty: number; lineTotal: number };

type OrderSummaryProps = {
  lines: SummaryLine[];
  totals: Totals;
  couponCode?: string;
  /** Shown instead of the shipping amount (e.g. while delivery is confirmed on WhatsApp). */
  shippingNote?: string;
  /** Extra content between the lines and the totals, e.g. a discount code box. */
  children?: ReactNode;
};

const Row = ({ label, value, strong }: { label: ReactNode; value: ReactNode; strong?: boolean }) => (
  <div className={`flex items-center justify-between ${strong ? "text-base font-semibold" : "text-sm"}`}>
    <span className={strong ? "" : "text-muted-foreground"}>{label}</span>
    <span className="tabular-nums">{value}</span>
  </div>
);

const OrderSummary = ({ lines, totals, couponCode, shippingNote, children }: OrderSummaryProps) => (
  <div className="rounded-lg border border-border bg-card/60 p-6">
    <h2 className="font-heading text-lg font-semibold">Order summary</h2>
    <ul className="mt-5 grid gap-4">
      {lines.map((line) => (
        <li key={line.key} className="flex items-center gap-3">
          <div className="relative shrink-0">
            <img src={line.image} alt="" className="h-14 w-14 rounded-md object-cover" />
            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
              {line.qty}
            </span>
          </div>
          <span className="min-w-0 flex-1 text-sm leading-snug">{line.name}</span>
          <span className="text-sm tabular-nums">{formatINR(line.lineTotal)}</span>
        </li>
      ))}
    </ul>

    {children && <div className="mt-5">{children}</div>}

    <div className="mt-5 grid gap-2 border-t border-border pt-5">
      <Row label="Subtotal" value={formatINR(totals.subtotal)} />
      {totals.discount > 0 && <Row label={`Discount${couponCode ? ` (${couponCode})` : ""}`} value={`− ${formatINR(totals.discount)}`} />}
      <Row label="Shipping" value={shippingNote ?? (totals.shipping === 0 ? "Free" : formatINR(totals.shipping))} />
      <div className="mt-2 border-t border-border pt-3">
        <Row strong label="Total" value={formatINR(totals.total)} />
        <p className="mt-1 text-xs text-muted-foreground">Inclusive of GST</p>
      </div>
    </div>
  </div>
);

export default OrderSummary;
