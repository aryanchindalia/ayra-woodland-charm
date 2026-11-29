import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { shop, useShop, type Settings } from "@/shop/backend";
import { PageHeader, Panel, adminInput, primaryButton } from "./adminUi";

const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="grid gap-1.5 text-sm">
    <span className="font-medium">{label}</span>
    {children}
    {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
  </label>
);

type Draft = Omit<Settings, "shippingFee" | "freeShippingAbove" | "gstRate"> & { shippingFee: string; freeShippingAbove: string; gstRate: string };

const toDraft = (s: Settings): Draft => ({
  ...s,
  shippingFee: String(s.shippingFee),
  freeShippingAbove: s.freeShippingAbove == null ? "" : String(s.freeShippingAbove),
  gstRate: String(s.gstRate),
});

const AdminSettings = () => {
  const settings = useShop((s) => s.settings);
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  useEffect(() => setDraft(toDraft(settings)), [settings]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const digits = (v: string) => v.replace(/[^\d.]/g, "");

  const [saving, setSaving] = useState(false);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const gstin = draft.gstin.trim().toUpperCase();
    if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return toast.error("That GSTIN doesn't look right (15 characters).");
    setSaving(true);
    try {
      await shop.saveSettings({
      shippingFee: Math.max(0, Math.round(Number(draft.shippingFee) || 0)),
      freeShippingAbove: draft.freeShippingAbove.trim() ? Math.round(Number(draft.freeShippingAbove)) : null,
      gstRate: Math.min(28, Math.max(0, Number(draft.gstRate) || 0)),
      legalName: draft.legalName.trim(),
      gstin,
      address: draft.address.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      });
      toast.success("Settings saved");
    } catch (e) {
      toast.error(`Couldn't save: ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Settings" />
      <form onSubmit={save} className="grid max-w-3xl gap-6">
        <Panel title="Shipping">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Shipping fee per order (₹)" hint="0 means free shipping on every order.">
              <input className={adminInput} inputMode="numeric" value={draft.shippingFee} onChange={(e) => set("shippingFee", digits(e.target.value))} />
            </Field>
            <Field label="Free shipping on orders above (₹)" hint="Leave empty to always charge the fee.">
              <input className={adminInput} inputMode="numeric" value={draft.freeShippingAbove} onChange={(e) => set("freeShippingAbove", digits(e.target.value))} />
            </Field>
          </div>
        </Panel>

        <Panel title="Business and tax invoice details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal business name">
              <input className={adminInput} value={draft.legalName} onChange={(e) => set("legalName", e.target.value)} />
            </Field>
            <Field label="GSTIN">
              <input className={`${adminInput} uppercase`} maxLength={15} value={draft.gstin} onChange={(e) => set("gstin", e.target.value)} placeholder="15 characters" />
            </Field>
            <Field label="GST rate on products (%)" hint="Prices include GST; invoices split it out. Confirm the rate for your HSN codes with your CA.">
              <input className={adminInput} inputMode="decimal" value={draft.gstRate} onChange={(e) => set("gstRate", digits(e.target.value))} />
            </Field>
            <div className="hidden sm:block" />
            <Field label="Email">
              <input className={adminInput} type="email" value={draft.email} onChange={(e) => set("email", e.target.value)} />
            </Field>
            <Field label="Phone">
              <input className={adminInput} value={draft.phone} onChange={(e) => set("phone", e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Registered address">
                <textarea className={`${adminInput} h-auto min-h-[72px] py-2`} value={draft.address} onChange={(e) => set("address", e.target.value)} />
              </Field>
            </div>
          </div>
        </Panel>

        <div>
          <button type="submit" className={primaryButton} disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </button>
        </div>
      </form>

    </>
  );
};

export default AdminSettings;
