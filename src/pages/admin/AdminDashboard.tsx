import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { useShop } from "@/shop/backend";
import { useCatalog } from "@/shop/catalog";
import { formatINR } from "@/shop/pricing";
import { formatDate } from "@/shop/pricing";
import { ONLINE_PAYMENTS, STORE_HOSTS } from "@/shop/config";
import { PageHeader, Panel, StatusBadge, secondaryButton } from "./adminUi";

const DAY = 86_400_000;

const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="rounded-lg border border-border bg-white p-5">
    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
    <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
  </div>
);

const AdminDashboard = () => {
  const orders = useShop((s) => s.orders);
  const settings = useShop((s) => s.settings);
  const catalog = useCatalog();
  const navigate = useNavigate();

  const recent = orders.filter((o) => o.status !== "cancelled" && Date.now() - new Date(o.createdAt).getTime() < 30 * DAY);
  const revenue = recent.reduce((sum, o) => sum + o.total, 0);
  const toDispatch = orders.filter((o) => o.status === "placed" || o.status === "packed");
  const priced = catalog.filter((p) => p.price != null && !p.hidden).length;
  const lowStock = catalog.filter((p) => p.stock != null && p.stock <= 5 && !p.hidden);

  const visible = catalog.filter((p) => !p.hidden).length;
  const checklist = [
    { done: true, label: "Database and secure admin login" },
    { done: ONLINE_PAYMENTS, label: "Connect Razorpay for online payments (orders come on WhatsApp until then)" },
    { done: false, label: "Order emails and WhatsApp updates to customers" },
    { done: Boolean(settings.gstin), label: "Add your GSTIN for tax invoices", to: "/admin/settings" },
    { done: priced === visible, label: `Set prices for every product (${priced} of ${visible} done)`, to: "/admin/products" },
  ];
  const storeUrl = window.location.hostname.startsWith("admin.") ? `https://${STORE_HOSTS[0]}/products#catalogue` : "/products#catalogue";

  return (
    <>
      <PageHeader title="Dashboard" description="How the store is doing over the last 30 days." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Sales" value={formatINR(revenue)} hint="Last 30 days, GST included" />
        <Stat label="Orders" value={String(recent.length)} hint="Last 30 days" />
        <Stat label="To dispatch" value={String(toDispatch.length)} hint="Placed or packed" />
        <Stat label="Average order" value={recent.length ? formatINR(Math.round(revenue / recent.length)) : "–"} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
        <Panel
          title="Latest orders"
          actions={orders.length > 0 && <Link to="/admin/orders" className="text-sm text-muted-foreground underline">See all</Link>}
        >
          {orders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-muted-foreground">
                {ONLINE_PAYMENTS
                  ? "No orders yet. Orders paid on the website will appear here."
                  : "No online orders yet. Until Razorpay is connected, customers send their orders on WhatsApp."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <a href={storeUrl} target="_blank" rel="noopener" className={secondaryButton}>
                  Open the store
                </a>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/orders/${o.id}`)}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 text-left text-sm hover:bg-card/50 sm:grid-cols-[170px_1fr_auto_auto]"
                  >
                    <span className="font-medium tabular-nums">{o.id}</span>
                    <span className="order-3 text-muted-foreground sm:order-none">
                      {o.customer.name} · {formatDate(o.createdAt)}
                    </span>
                    <span className="tabular-nums">{formatINR(o.total)}</span>
                    <span className="order-4 justify-self-end sm:order-none">
                      <StatusBadge status={o.status} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="grid content-start gap-6">
          <Panel title="Still to do">
            <ul className="grid gap-3 text-sm">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-start gap-2.5">
                  {item.done ? (
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle size={17} className="mt-0.5 shrink-0 text-muted-foreground" />
                  )}
                  {item.to ? (
                    <Link to={item.to} className={`hover:underline ${item.done ? "text-muted-foreground line-through" : ""}`}>
                      {item.label}
                    </Link>
                  ) : (
                    <span>{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </Panel>

          {lowStock.length > 0 && (
            <Panel title="Low stock">
              <ul className="grid gap-2 text-sm">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <AlertTriangle size={14} className="text-amber-600" /> {p.name}
                    </span>
                    <span className="tabular-nums text-muted-foreground">{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
