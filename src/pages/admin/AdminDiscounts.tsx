import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { shop, useShop, type Coupon } from "@/shop/backend";
import { formatINR } from "@/shop/pricing";
import { PageHeader, Panel, adminInput, primaryButton } from "./adminUi";

const describe = (c: Coupon) =>
  `${c.type === "percent" ? `${c.value}% off` : `${formatINR(c.value)} off`}${c.minOrder ? ` orders of ${formatINR(c.minOrder)} or more` : ""}`;

const AdminDiscounts = () => {
  const coupons = useShop((s) => s.coupons);
  const orders = useShop((s) => s.orders);
  const [code, setCode] = useState("");
  const [type, setType] = useState<Coupon["type"]>("percent");
  const [value, setValue] = useState("");
  const [minOrder, setMinOrder] = useState("");

  const add = async (event: FormEvent) => {
    event.preventDefault();
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, "");
    const amount = Number(value);
    if (!/^[A-Z0-9_-]{3,20}$/.test(cleanCode)) return toast.error("Use 3–20 letters or numbers for the code.");
    if (!amount || amount <= 0 || (type === "percent" && amount > 90)) return toast.error(type === "percent" ? "Enter a percentage from 1 to 90." : "Enter an amount in rupees.");
    if (coupons.some((c) => c.code === cleanCode)) return toast.error(`${cleanCode} already exists.`);
    try {
      await shop.upsertCoupon({ code: cleanCode, type, value: amount, minOrder: Number(minOrder) || undefined, active: true });
    } catch (e) {
      return toast.error(`Couldn't save: ${(e as Error).message}`);
    }
    toast.success(`${cleanCode} created`);
    setCode("");
    setValue("");
    setMinOrder("");
  };

  return (
    <>
      <PageHeader title="Discounts" description="Codes customers can enter at checkout." />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="overflow-x-auto rounded-lg border border-border bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="border-b border-border bg-card/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Discount</th>
                <th className="px-4 py-3 font-medium">Used</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td className="px-4 py-3 font-mono font-medium">{c.code}</td>
                  <td className="px-4 py-3 text-muted-foreground">{describe(c)}</td>
                  <td className="px-4 py-3 tabular-nums">{orders.filter((o) => o.couponCode === c.code).length}</td>
                  <td className="px-4 py-3">
                    <Switch checked={c.active} onCheckedChange={(active) => shop.upsertCoupon({ ...c, active }).catch((e: Error) => toast.error(`Couldn't save: ${e.message}`))} aria-label={`${c.code} active`} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        shop.deleteCoupon(c.code).then(
                          () => toast.success(`${c.code} deleted`),
                          (e: Error) => toast.error(`Couldn't delete: ${e.message}`),
                        )
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-card hover:text-destructive"
                      aria-label={`Delete ${c.code}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    No discount codes yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Panel title="New code">
          <form onSubmit={add} className="grid gap-4 text-sm">
            <label className="grid gap-1.5">
              <span className="font-medium">Code</span>
              <input className={`${adminInput} font-mono uppercase`} value={code} onChange={(e) => setCode(e.target.value)} placeholder="DIWALI15" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1.5">
                <span className="font-medium">Type</span>
                <select className={adminInput} value={type} onChange={(e) => setType(e.target.value as Coupon["type"])}>
                  <option value="percent">% off</option>
                  <option value="flat">₹ off</option>
                </select>
              </label>
              <label className="grid gap-1.5">
                <span className="font-medium">{type === "percent" ? "Percent" : "Amount (₹)"}</span>
                <input className={adminInput} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ""))} />
              </label>
            </div>
            <label className="grid gap-1.5">
              <span className="font-medium">Minimum order (₹, optional)</span>
              <input className={adminInput} inputMode="numeric" value={minOrder} onChange={(e) => setMinOrder(e.target.value.replace(/[^\d]/g, ""))} />
            </label>
            <button type="submit" className={primaryButton}>
              Create code
            </button>
          </form>
        </Panel>
      </div>
    </>
  );
};

export default AdminDiscounts;
