import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Search } from "lucide-react";
import { ORDER_STATUSES, useShop, type Order, type OrderStatus } from "@/shop/backend";
import { formatINR } from "@/shop/pricing";
import { formatDateTime } from "@/shop/pricing";
import { PageHeader, StatusBadge, adminInput, secondaryButton } from "./adminUi";

const csvCell = (value: string | number | undefined) => `"${String(value ?? "").replace(/"/g, '""')}"`;

function downloadCsv(orders: Order[]) {
  const header = ["Order", "Date", "Status", "Customer", "Phone", "Email", "City", "State", "PIN", "Company", "GSTIN", "Items", "Subtotal", "Discount", "Shipping", "Total", "Courier", "Tracking"];
  const rows = orders.map((o) => [
    o.id,
    o.createdAt,
    o.status,
    o.customer.name,
    o.customer.phone,
    o.customer.email,
    o.customer.city,
    o.customer.state,
    o.customer.pincode,
    o.company?.name,
    o.company?.gstin,
    o.lines.map((l) => `${l.name} x${l.qty}`).join("; "),
    o.subtotal,
    o.discount,
    o.shipping,
    o.total,
    o.courier,
    o.trackingNumber,
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `ayra-orders-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

const AdminOrders = () => {
  const orders = useShop((s) => s.orders);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (status === "all" || o.status === status) &&
        (!q ||
          o.id.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.phone.includes(q) ||
          o.customer.email.toLowerCase().includes(q) ||
          o.company?.name.toLowerCase().includes(q)),
    );
  }, [orders, query, status]);

  const count = (s: OrderStatus | "all") => (s === "all" ? orders.length : orders.filter((o) => o.status === s).length);

  return (
    <>
      <PageHeader
        title="Orders"
        description={`${orders.length} order${orders.length === 1 ? "" : "s"} in total`}
        actions={
          <button type="button" className={secondaryButton} onClick={() => downloadCsv(filtered)} disabled={filtered.length === 0}>
            <Download size={15} /> Export CSV
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input className={`${adminInput} pl-9`} placeholder="Order, name, phone or company" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[{ value: "all" as const, label: "All" }, ...ORDER_STATUSES].map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => setStatus(s.value)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                status === s.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.value === "placed" ? "New" : s.label} <span className="tabular-nums opacity-70">{count(s.value)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-border bg-card/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Items</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((o) => (
              <tr key={o.id} onClick={() => navigate(`/admin/orders/${o.id}`)} className="cursor-pointer hover:bg-card/40">
                <td className="px-4 py-3 font-medium tabular-nums">{o.id}</td>
                <td className="px-4 py-3 text-muted-foreground">{formatDateTime(o.createdAt)}</td>
                <td className="px-4 py-3">
                  {o.customer.name}
                  <span className="block text-xs text-muted-foreground">{o.company?.name ?? `${o.customer.city}, ${o.customer.state}`}</span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{o.lines.reduce((n, l) => n + l.qty, 0)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatINR(o.total)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  {orders.length === 0 ? "No orders yet." : "No orders match this search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default AdminOrders;
