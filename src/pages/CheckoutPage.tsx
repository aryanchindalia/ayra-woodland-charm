import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import OrderSummary from "@/components/shop/OrderSummary";
import WhatsAppOrder from "@/components/shop/WhatsAppOrder";
import { ONLINE_PAYMENTS } from "@/shop/config";
import { useCart } from "@/shop/cart";
import { shop, useShop, type Customer } from "@/shop/backend";
import { computeTotals, couponProblem, findCoupon, formatINR, INDIAN_STATES } from "@/shop/pricing";

type Form = Customer & { wantsInvoice: boolean; companyName: string; gstin: string; notes: string };

const EMPTY: Form = {
  name: "",
  phone: "",
  email: "",
  line1: "",
  line2: "",
  city: "",
  state: "Rajasthan",
  pincode: "",
  wantsInvoice: false,
  companyName: "",
  gstin: "",
  notes: "",
};

const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function validate(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {};
  if (f.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) e.phone = "Enter a 10-digit Indian mobile number.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  if (f.line1.trim().length < 4) e.line1 = "Enter your house / building and street.";
  if (f.city.trim().length < 2) e.city = "Enter your city.";
  if (!/^[1-9]\d{5}$/.test(f.pincode.trim())) e.pincode = "Enter a 6-digit PIN code.";
  if (f.wantsInvoice) {
    if (f.companyName.trim().length < 2) e.companyName = "Enter the company name for the invoice.";
    if (f.gstin.trim() && !GSTIN.test(f.gstin.trim().toUpperCase())) e.gstin = "That doesn't look like a valid 15-character GSTIN.";
  }
  return e;
}

const Field = ({ label, error, children, className = "" }: { label: string; error?: string; children: ReactNode; className?: string }) => (
  <label className={`grid gap-1.5 text-sm ${className}`}>
    <span className="font-medium">{label}</span>
    {children}
    {error && <span className="text-xs text-destructive">{error}</span>}
  </label>
);

const inputClass =
  "h-11 rounded-md border border-input bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

const CheckoutPage = () => {
  const { lines, subtotal, clear } = useCart();
  const settings = useShop((s) => s.settings);
  const coupons = useShop((s) => s.coupons);
  const navigate = useNavigate();

  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [codeInput, setCodeInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string>();
  const [codeError, setCodeError] = useState<string>();
  const [paying, setPaying] = useState(false);

  const coupon = findCoupon(coupons, appliedCode);
  const totals = computeTotals(subtotal, coupon, settings);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  if (lines.length === 0) {
    return (
      <div className="container mx-auto px-4 pb-24 pt-32 text-center">
        <h1 className="font-heading text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">Add something to your cart before checking out.</p>
        <Link to="/products#catalogue" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
          Browse products
        </Link>
      </div>
    );
  }

  if (!ONLINE_PAYMENTS) return <WhatsAppOrder lines={lines} totals={totals} />;

  const applyCode = () => {
    const found = findCoupon(coupons, codeInput);
    const problem = couponProblem(found, subtotal);
    if (problem) {
      setCodeError(problem);
      setAppliedCode(undefined);
      return;
    }
    setCodeError(undefined);
    setAppliedCode(found!.code);
    toast.success(`Code ${found!.code} applied`);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      toast.error("Please check the highlighted fields.");
      document.querySelector(`[name="${Object.keys(found)[0]}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setPaying(true);
  };

  const completePayment = async (success: boolean) => {
    if (!success) {
      setPaying(false);
      toast.error("Payment didn't go through. You haven't been charged; please try again.");
      return;
    }
    let order;
    try {
      order = await shop.createOrder({
      lines: lines.map((l) => ({ productId: l.product.id, variantId: l.variant?.id, name: l.name, price: l.unitPrice, qty: l.qty, image: l.product.image })),
      subtotal: totals.subtotal,
      discount: totals.discount,
      couponCode: totals.discount > 0 ? coupon?.code : undefined,
      shipping: totals.shipping,
      total: totals.total,
      customer: {
        name: form.name.trim(),
        phone: form.phone.replace(/\D/g, "").slice(-10),
        email: form.email.trim(),
        line1: form.line1.trim(),
        line2: form.line2?.trim() || undefined,
        city: form.city.trim(),
        state: form.state,
        pincode: form.pincode.trim(),
      },
      company: form.wantsInvoice ? { name: form.companyName.trim(), gstin: form.gstin.trim().toUpperCase() || undefined } : undefined,
      notes: form.notes.trim() || undefined,
      payment: { method: "razorpay", status: "paid", reference: `pay_demo_${Math.random().toString(36).slice(2, 12)}`, demo: true },
      });
    } catch (e) {
      setPaying(false);
      toast.error(`We couldn't place your order: ${(e as Error).message}`);
      return;
    }
    clear();
    setPaying(false);
    navigate(`/order/${order.id}`, { replace: true });
  };

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto max-w-6xl px-4">
        <h1 className="font-heading text-3xl font-bold md:text-5xl">Checkout</h1>

        <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
          <div className="grid gap-10">
            <section className="grid gap-4">
              <h2 className="font-heading text-xl font-semibold">Contact</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={errors.name}>
                  <input name="name" className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
                </Field>
                <Field label="Mobile number" error={errors.phone}>
                  <input name="phone" className={inputClass} value={form.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="10-digit number" />
                </Field>
                <Field label="Email" error={errors.email} className="sm:col-span-2">
                  <input name="email" type="email" className={inputClass} value={form.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
                </Field>
              </div>
            </section>

            <section className="grid gap-4">
              <h2 className="font-heading text-xl font-semibold">Delivery address</h2>
              <Field label="House / building, street" error={errors.line1}>
                <input name="line1" className={inputClass} value={form.line1} onChange={(e) => set("line1", e.target.value)} autoComplete="address-line1" />
              </Field>
              <Field label="Area, landmark (optional)">
                <input name="line2" className={inputClass} value={form.line2} onChange={(e) => set("line2", e.target.value)} autoComplete="address-line2" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="City" error={errors.city}>
                  <input name="city" className={inputClass} value={form.city} onChange={(e) => set("city", e.target.value)} autoComplete="address-level2" />
                </Field>
                <Field label="State">
                  <select name="state" className={inputClass} value={form.state} onChange={(e) => set("state", e.target.value)}>
                    {INDIAN_STATES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field label="PIN code" error={errors.pincode}>
                  <input name="pincode" className={inputClass} value={form.pincode} onChange={(e) => set("pincode", e.target.value)} inputMode="numeric" autoComplete="postal-code" />
                </Field>
              </div>
            </section>

            <section className="grid gap-4">
              <label className="flex items-center gap-3 text-sm font-medium">
                <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={form.wantsInvoice} onChange={(e) => set("wantsInvoice", e.target.checked)} />
                I need a GST invoice for my company
              </label>
              {form.wantsInvoice && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Company name" error={errors.companyName}>
                    <input name="companyName" className={inputClass} value={form.companyName} onChange={(e) => set("companyName", e.target.value)} autoComplete="organization" />
                  </Field>
                  <Field label="GSTIN (optional)" error={errors.gstin}>
                    <input name="gstin" className={`${inputClass} uppercase`} value={form.gstin} onChange={(e) => set("gstin", e.target.value)} maxLength={15} placeholder="15 characters" />
                  </Field>
                </div>
              )}
              <Field label="Order notes (optional)">
                <textarea
                  name="notes"
                  className="min-h-[88px] rounded-md border border-input bg-white px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  value={form.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  placeholder="Gift message, delivery instructions…"
                />
              </Field>
            </section>

            <section className="grid gap-3 rounded-lg border border-border p-5">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold">
                <Lock size={18} /> Payment
              </h2>
              <p className="text-sm text-muted-foreground">
                Pay securely by UPI, debit or credit card, or netbanking through Razorpay. Your card details never reach our website.
              </p>
              <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Demo mode: Razorpay isn't connected yet, so the next step simulates the payment. No money is charged.
              </p>
            </section>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <OrderSummary
              lines={lines.map((l) => ({ key: l.key, name: l.name, image: l.product.image, qty: l.qty, lineTotal: l.lineTotal }))}
              totals={totals}
              couponCode={coupon?.code}
            >
              <div className="flex gap-2">
                <input
                  className={`${inputClass} flex-1 uppercase`}
                  placeholder="Discount code"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      applyCode();
                    }
                  }}
                />
                <button type="button" onClick={applyCode} className="h-11 rounded-md border border-primary px-4 text-sm font-medium text-primary hover:bg-primary hover:text-primary-foreground">
                  Apply
                </button>
              </div>
              {codeError && <p className="mt-1.5 text-xs text-destructive">{codeError}</p>}
              {coupon && !codeError && (
                <button type="button" onClick={() => setAppliedCode(undefined)} className="mt-1.5 text-xs text-muted-foreground underline">
                  Remove code {coupon.code}
                </button>
              )}
            </OrderSummary>

            <button type="submit" className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground transition hover:bg-walnut-light">
              <ShieldCheck size={17} /> Pay {formatINR(totals.total)} securely
            </button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              By placing this order you agree to our <Link to="/policies/terms" className="underline">terms</Link>,{" "}
              <Link to="/policies/shipping" className="underline">shipping</Link> and <Link to="/policies/refund" className="underline">refund</Link> policies.
            </p>
          </div>
        </form>
      </div>

      {/* Stand-in for the Razorpay checkout window */}
      <Dialog open={paying} onOpenChange={(open) => !open && setPaying(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Razorpay checkout (demo)</DialogTitle>
            <DialogDescription>When Razorpay is connected, its secure payment window opens here for UPI, cards and netbanking.</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg bg-card p-4 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">AYRA – The Wooden Studio</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{formatINR(totals.total)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{form.email || "customer@example.com"}</p>
          </div>
          <div className="grid gap-2">
            <button type="button" onClick={() => completePayment(true)} className="h-11 rounded-full bg-primary text-sm font-medium text-primary-foreground">
              Simulate successful payment
            </button>
            <button type="button" onClick={() => completePayment(false)} className="h-11 rounded-full border border-border text-sm font-medium">
              Simulate failed payment
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CheckoutPage;
