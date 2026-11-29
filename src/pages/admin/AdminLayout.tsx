import { NavLink, Outlet } from "react-router-dom";
import { ExternalLink, LayoutDashboard, Loader2, LogOut, Package, Settings, ShoppingCart, TicketPercent } from "lucide-react";
import logo from "@/assets/hero/logo-tight.png";
import { useShop } from "@/shop/backend";
import { STORE_HOSTS } from "@/shop/config";
import { useAdmin } from "./AdminGate";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/discounts", label: "Discounts", icon: TicketPercent },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

// On the admin subdomain, "View store" goes to the main site.
const STORE_URL = window.location.hostname.startsWith("admin.") ? `https://${STORE_HOSTS[0]}/` : "/";

/** Store admin shell: sidebar on desktop, scrolling tab bar on phones. */
const AdminLayout = () => {
  const { email, signOut } = useAdmin();
  const status = useShop((s) => s.status.admin);

  return (
    <div className="min-h-screen bg-[hsl(35_25%_97%)] font-body text-foreground md:grid md:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 z-30 border-b border-border bg-white md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:block md:px-5 md:py-6">
          <NavLink to="/admin" className="flex items-center gap-2">
            <img src={logo} alt="AYRA" className="h-8 w-auto md:h-10" />
            <span className="rounded bg-card px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Admin</span>
          </NavLink>
          <button type="button" onClick={signOut} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground md:hidden">
            <LogOut size={13} /> Sign out
          </button>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-2 md:mt-2 md:grid md:px-3 md:pb-0">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition ${
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-card hover:text-foreground"
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-6 left-5 right-5 hidden gap-3 text-sm md:grid">
          <a href={STORE_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
            View store <ExternalLink size={13} />
          </a>
          <div className="border-t border-border pt-3">
            <p className="truncate text-xs text-muted-foreground" title={email}>
              {email}
            </p>
            <button type="button" onClick={signOut} className="mt-1.5 inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground">
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8">
        {status === "loading" || status === "idle" ? (
          <p className="flex items-center gap-2 py-20 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading store data…
          </p>
        ) : status === "error" ? (
          <p className="py-20 text-sm text-destructive">Couldn't load the store data. Check your connection and refresh the page.</p>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
};

export default AdminLayout;
