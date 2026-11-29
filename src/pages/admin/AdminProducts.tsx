import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { categories } from "@/data/products";
import { shop, useShop } from "@/shop/backend";
import { BASE_PRICES, VARIANTS, useCatalog, type ShopProduct } from "@/shop/catalog";
import { formatINR } from "@/shop/pricing";
import { PageHeader, adminInput } from "./adminUi";

/** A number cell that saves when you leave it or press Enter. Empty means "none". */
const NumberCell = ({ value, onSave, placeholder }: { value: number | null; onSave: (v: number | null) => void; placeholder: string }) => {
  const [draft, setDraft] = useState<string>();
  const shown = draft ?? (value == null ? "" : String(value));

  const commit = () => {
    if (draft === undefined) return;
    const trimmed = draft.trim();
    const next = trimmed === "" ? null : Math.max(0, Math.round(Number(trimmed)));
    if (trimmed !== "" && !Number.isFinite(next)) {
      setDraft(undefined);
      return;
    }
    if (next !== value) onSave(next);
    setDraft(undefined);
  };

  return (
    <input
      className={`${adminInput} h-9 w-28 tabular-nums`}
      inputMode="numeric"
      value={shown}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ""))}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
    />
  );
};

/** Saves a product change and reports the result. */
const save = (productId: string, patch: Parameters<typeof shop.setProductOverride>[1]) =>
  shop.setProductOverride(productId, patch).then(
    () => toast.success("Saved"),
    (e: Error) => toast.error(`Couldn't save: ${e.message}`),
  );

const state = (p: ShopProduct) => {
  if (p.hidden) return { label: "Hidden", className: "bg-stone-200 text-stone-700" };
  if (p.price == null) return { label: "Quote only", className: "bg-amber-100 text-amber-900" };
  if (p.stock === 0) return { label: "Sold out", className: "bg-rose-100 text-rose-900" };
  return { label: "On sale", className: "bg-emerald-100 text-emerald-900" };
};

const AdminProducts = () => {
  const catalog = useCatalog();
  const overrides = useShop((s) => s.overrides);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((p) => (category === "All" || p.category === category) && (!q || p.name.toLowerCase().includes(q)));
  }, [catalog, query, category]);

  const onSale = catalog.filter((p) => p.purchasable).length;

  return (
    <>
      <PageHeader
        title="Products"
        description={`${onSale} of ${catalog.length} products can be bought online. The rest show "Price on request" with a WhatsApp quote button. Leave stock empty for made-to-order pieces.`}
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input className={`${adminInput} pl-9`} placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className={`${adminInput} w-auto`} value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-white">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-border bg-card/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Price (₹, incl. GST)</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3 font-medium">Shown in store</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((p) => {
              const s = state(p);
              const base = BASE_PRICES[p.id];
              return (
                <tr key={p.id}>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt="" className="h-11 w-11 rounded object-cover" />
                      <span>
                        <a href={`/products/${p.slug}`} target="_blank" rel="noopener" className="font-medium hover:underline">
                          {p.name}
                        </a>
                        <span className="block text-xs text-muted-foreground">{p.category}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {VARIANTS[p.id] ? (
                      <div className="grid gap-1.5">
                        {VARIANTS[p.id].options.map((o) => {
                          const saved = overrides[p.id]?.variantPrices ?? {};
                          const current = p.options.find((x) => x.id === o.id)?.price ?? null;
                          return (
                            <label key={o.id} className="flex items-center gap-2">
                              <NumberCell
                                value={current}
                                placeholder="Not sold"
                                onSave={(price) => save(p.id, { variantPrices: { ...saved, [o.id]: price ?? 0 } })}
                              />
                              <span className="text-xs text-muted-foreground">{o.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    ) : (
                      <>
                        <NumberCell value={p.price} placeholder="On request" onSave={(price) => save(p.id, { price: price || null })} />
                        {base != null && p.price !== base && (
                          <button
                            type="button"
                            className="mt-1 block text-[11px] text-muted-foreground underline"
                            onClick={() => save(p.id, { price: base })}
                          >
                            Reset to {formatINR(base)}
                          </button>
                        )}
                      </>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <NumberCell value={p.stock} placeholder="Made to order" onSave={(stock) => save(p.id, { stock })} />
                  </td>
                  <td className="px-4 py-2.5">
                    <Switch checked={!p.hidden} onCheckedChange={(on) => save(p.id, { hidden: !on })} aria-label={`Show ${p.name} in store`} />
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.className}`}>{s.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default AdminProducts;
