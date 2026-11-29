import type { ReactNode } from "react";
import type { OrderStatus } from "@/shop/backend";
import { ORDER_STATUSES } from "@/shop/backend";

const STATUS_STYLES: Record<OrderStatus, string> = {
  placed: "bg-amber-100 text-amber-900",
  packed: "bg-sky-100 text-sky-900",
  shipped: "bg-indigo-100 text-indigo-900",
  delivered: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-stone-200 text-stone-700",
};

export const statusLabel = (status: OrderStatus) => ORDER_STATUSES.find((s) => s.value === status)?.label ?? status;

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}>
    {statusLabel(status)}
  </span>
);

export const PageHeader = ({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="font-heading text-2xl font-bold md:text-3xl">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export const Panel = ({ title, children, className = "", actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) => (
  <section className={`rounded-lg border border-border bg-white p-5 ${className}`}>
    {(title || actions) && (
      <div className="mb-4 flex items-center justify-between gap-3">
        {title && <h2 className="font-heading text-base font-semibold">{title}</h2>}
        {actions}
      </div>
    )}
    {children}
  </section>
);

export const adminInput =
  "h-10 w-full rounded-md border border-input bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

export const primaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-walnut-light disabled:opacity-50";

export const secondaryButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-white px-4 text-sm font-medium transition hover:bg-card";
