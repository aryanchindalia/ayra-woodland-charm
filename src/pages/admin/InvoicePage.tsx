import { Link, useParams } from "react-router-dom";
import { Printer } from "lucide-react";
import logo from "@/assets/hero/logo-tight.png";
import { useShop } from "@/shop/backend";
import { formatINR } from "@/shop/pricing";
import { formatDate } from "@/shop/pricing";

/** The state the business is registered in; same-state sales split GST into CGST + SGST. */
const SELLER_STATE = "Rajasthan";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function belowHundred(n: number) {
  return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`;
}

/** 12,34,567 → "Twelve Lakh Thirty Four Thousand Five Hundred Sixty Seven" (Indian numbering). */
function inWords(amount: number): string {
  let n = Math.round(amount);
  if (n === 0) return "Zero";
  const parts: string[] = [];
  const units: [number, string][] = [
    [10_000_000, "Crore"],
    [100_000, "Lakh"],
    [1_000, "Thousand"],
    [100, "Hundred"],
  ];
  for (const [size, name] of units) {
    if (n >= size) {
      const count = Math.floor(n / size);
      parts.push(`${size === 10_000_000 ? inWords(count) : belowHundred(count)} ${name}`);
      n %= size;
    }
  }
  if (n) parts.push(belowHundred(n));
  return parts.join(" ");
}

const InvoicePage = () => {
  const { id } = useParams();
  const orders = useShop((s) => s.orders);
  const settings = useShop((s) => s.settings);
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="p-10 text-center">
        <p>Order not found.</p>
        <Link to="/admin/orders" className="underline">
          Back to orders
        </Link>
      </div>
    );
  }

  const c = order.customer;
  const rate = settings.gstRate;
  // Round to paise so the printed parts always add up to the total.
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const taxable = round2(order.total / (1 + rate / 100));
  const tax = round2(order.total - taxable);
  const cgst = round2(tax / 2);
  const sgst = round2(tax - cgst);
  const sameState = c.state === SELLER_STATE;

  return (
    <div className="min-h-screen bg-stone-100 py-8 font-body text-[13px] text-stone-900 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-[800px] justify-end gap-2 px-4 print:hidden">
        <Link to={`/admin/orders/${order.id}`} className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm">
          Back to order
        </Link>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md bg-stone-900 px-4 py-2 text-sm text-white">
          <Printer size={15} /> Print or save as PDF
        </button>
      </div>

      <article className="relative mx-auto max-w-[800px] overflow-hidden bg-white p-10 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        {order.payment.demo && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="-rotate-[24deg] text-[110px] font-bold uppercase tracking-widest text-stone-900/[0.05]">Demo</span>
          </span>
        )}

        <header className="flex items-start justify-between gap-8 border-b border-stone-200 pb-6">
          <div>
            <img src={logo} alt="AYRA" className="h-12 w-auto" />
            <p className="mt-3 font-semibold">{settings.legalName}</p>
            <p className="mt-1 max-w-xs leading-relaxed text-stone-600">{settings.address}</p>
            <p className="mt-1 text-stone-600">
              {settings.email} · {settings.phone}
            </p>
            <p className="mt-1">
              GSTIN:{" "}
              {settings.gstin ? (
                <span className="font-medium">{settings.gstin}</span>
              ) : (
                <mark className="bg-amber-100 px-1 text-amber-900">add in Admin → Settings</mark>
              )}
            </p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-bold uppercase tracking-wide">Tax invoice</h1>
            <dl className="mt-3 grid grid-cols-[auto_auto] justify-end gap-x-4 gap-y-1 text-stone-600">
              <dt>Invoice no.</dt>
              <dd className="font-medium text-stone-900 tabular-nums">{order.id}</dd>
              <dt>Date</dt>
              <dd className="text-stone-900">{formatDate(order.createdAt)}</dd>
              <dt>Place of supply</dt>
              <dd className="text-stone-900">{c.state}</dd>
            </dl>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-8 border-b border-stone-200 py-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Bill to</p>
            <p className="mt-2 font-medium">{order.company?.name ?? c.name}</p>
            {order.company?.gstin && <p>GSTIN: {order.company.gstin}</p>}
            {order.company && <p className="text-stone-600">Attn: {c.name}</p>}
            <p className="text-stone-600">
              {c.email} · +91 {c.phone}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Ship to</p>
            <p className="mt-2 font-medium">{c.name}</p>
            <p className="leading-relaxed text-stone-600">
              {c.line1}
              {c.line2 && `, ${c.line2}`}
              <br />
              {c.city}, {c.state} {c.pincode}
            </p>
          </div>
        </section>

        <table className="mt-6 w-full">
          <thead className="border-b border-stone-300 text-left text-[11px] uppercase tracking-wider text-stone-500">
            <tr>
              <th className="py-2 pr-2 font-semibold">#</th>
              <th className="py-2 pr-2 font-semibold">Item</th>
              <th className="py-2 pr-2 text-right font-semibold">Qty</th>
              <th className="py-2 pr-2 text-right font-semibold">Rate (incl. GST)</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {order.lines.map((l, i) => (
              <tr key={`${l.productId}-${i}`}>
                <td className="py-2.5 pr-2 text-stone-500">{i + 1}</td>
                <td className="py-2.5 pr-2">{l.name}</td>
                <td className="py-2.5 pr-2 text-right tabular-nums">{l.qty}</td>
                <td className="py-2.5 pr-2 text-right tabular-nums">{formatINR(l.price)}</td>
                <td className="py-2.5 text-right tabular-nums">{formatINR(l.price * l.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 grid grid-cols-[1fr_280px] gap-8 border-t border-stone-300 pt-4">
          <div className="text-stone-600">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Amount in words</p>
            <p className="mt-1 text-stone-900">Rupees {inWords(order.total)} Only</p>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-stone-500">Payment</p>
            <p className="mt-1">
              Paid online via Razorpay{order.payment.reference && ` · ${order.payment.reference}`}
            </p>
          </div>
          <dl className="grid gap-1.5">
            <div className="flex justify-between">
              <dt className="text-stone-600">Items</dt>
              <dd className="tabular-nums">{formatINR(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-stone-600">Discount{order.couponCode && ` (${order.couponCode})`}</dt>
                <dd className="tabular-nums">− {formatINR(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-stone-600">Shipping</dt>
              <dd className="tabular-nums">{formatINR(order.shipping)}</dd>
            </div>
            <div className="mt-1 flex justify-between border-t border-stone-200 pt-2">
              <dt className="text-stone-600">Taxable value</dt>
              <dd className="tabular-nums">{money.format(taxable)}</dd>
            </div>
            {sameState ? (
              <>
                <div className="flex justify-between">
                  <dt className="text-stone-600">CGST {rate / 2}%</dt>
                  <dd className="tabular-nums">{money.format(cgst)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-600">SGST {rate / 2}%</dt>
                  <dd className="tabular-nums">{money.format(sgst)}</dd>
                </div>
              </>
            ) : (
              <div className="flex justify-between">
                <dt className="text-stone-600">IGST {rate}%</dt>
                <dd className="tabular-nums">{money.format(tax)}</dd>
              </div>
            )}
            <div className="mt-1 flex justify-between border-t border-stone-900 pt-2 text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{money.format(order.total)}</dd>
            </div>
          </dl>
        </div>

        <footer className="mt-12 flex items-end justify-between gap-8 border-t border-stone-200 pt-6 text-[11px] text-stone-500">
          <p className="max-w-sm">
            Thank you for choosing handcrafted. This is a computer-generated invoice.
            {order.payment.demo && " Demo order: not a valid tax document."}
          </p>
          <p className="text-right">
            For {settings.legalName}
            <br />
            <span className="mt-8 inline-block">Authorised signatory</span>
          </p>
        </footer>
      </article>
    </div>
  );
};

export default InvoicePage;
