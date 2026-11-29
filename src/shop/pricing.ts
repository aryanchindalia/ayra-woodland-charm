import type { Coupon, Settings } from "./backend";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** ₹1,275 */
export const formatINR = (amount: number) => inr.format(amount);

/** 30 Nov 2026, 4:05 pm */
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** 30 Nov 2026 */
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export type Totals = { subtotal: number; discount: number; shipping: number; total: number };

/** Why a code can't be applied right now, or null when it can. */
export function couponProblem(coupon: Coupon | undefined, subtotal: number): string | null {
  if (!coupon) return "This code isn't valid.";
  if (!coupon.active) return "This code is no longer active.";
  if (coupon.minOrder && subtotal < coupon.minOrder) return `Add items worth ${formatINR(coupon.minOrder)} or more to use this code.`;
  return null;
}

export function findCoupon(coupons: Coupon[], code: string | undefined) {
  if (!code) return undefined;
  return coupons.find((c) => c.code === code.trim().toUpperCase());
}

export function computeTotals(subtotal: number, coupon: Coupon | undefined, settings: Settings): Totals {
  let discount = 0;
  if (coupon && !couponProblem(coupon, subtotal)) {
    discount = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
  }
  const afterDiscount = subtotal - discount;
  const freeShipping = settings.freeShippingAbove != null && afterDiscount >= settings.freeShippingAbove;
  const shipping = subtotal === 0 || freeShipping ? 0 : settings.shippingFee;
  return { subtotal, discount, shipping, total: afterDiscount + shipping };
}

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
