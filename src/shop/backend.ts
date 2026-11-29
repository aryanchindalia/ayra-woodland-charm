import { useSyncExternalStore } from "react";
import { supabase } from "./supabase";

/*
 * Shop data, kept in AYRA's Supabase database.
 *
 * Prices, stock and store settings load for every visitor (the catalogue starts from the prices in the
 * code, so nothing flickers). Orders and discount codes load only for signed-in admins; the database's
 * row security rules enforce that, whatever this code does.
 */

export type OrderStatus = "placed" | "packed" | "shipped" | "delivered" | "cancelled";

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "placed", label: "Order placed" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

/** One line of an order; `name` already includes the chosen size or style, if any. */
export type OrderLine = { productId: string; variantId?: string; name: string; price: number; qty: number; image: string };

export type Customer = {
  name: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
};

export type Order = {
  id: string;
  createdAt: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  total: number;
  customer: Customer;
  company?: { name: string; gstin?: string };
  notes?: string;
  payment: { method: "razorpay"; status: "paid" | "pending" | "failed"; reference?: string; demo: boolean };
  status: OrderStatus;
  history: { status: OrderStatus; at: string }[];
  courier?: string;
  trackingNumber?: string;
  internalNote?: string;
};

export type Coupon = { code: string; type: "percent" | "flat"; value: number; minOrder?: number; active: boolean };

export type Settings = {
  shippingFee: number;
  /** GST rate in %, used to split GST-inclusive prices on invoices. */
  gstRate: number;
  freeShippingAbove: number | null;
  legalName: string;
  gstin: string;
  address: string;
  email: string;
  phone: string;
};

export type ProductOverride = { price?: number | null; stock?: number | null; hidden?: boolean; variantPrices?: Record<string, number | null> };

export type ShopState = {
  overrides: Record<string, ProductOverride>;
  orders: Order[];
  coupons: Coupon[];
  settings: Settings;
  /** What has arrived from the database so far. */
  status: { catalogue: "loading" | "ready" | "error"; admin: "idle" | "loading" | "ready" | "error" };
};

const DEFAULT_SETTINGS: Settings = {
  shippingFee: 0,
  gstRate: 5,
  freeShippingAbove: null,
  legalName: "AYRA – The Wooden Studio",
  gstin: "",
  address: "3rd Floor, Ganpati Plaza, Near Ghantaghar, Sardarshahr – 331403, District Churu, Rajasthan",
  email: "ayrathewoodenstudio@gmail.com",
  phone: "+91 63778 53655",
};

let state: ShopState = {
  overrides: {},
  orders: [],
  coupons: [],
  settings: DEFAULT_SETTINGS,
  status: { catalogue: "loading", admin: "idle" },
};
const listeners = new Set<() => void>();
const set = (patch: Partial<ShopState>) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
};

/* ---------- Database rows <-> app shapes ---------- */

type ProductRow = { product_id: string; price: number | null; stock: number | null; hidden: boolean; variant_prices: Record<string, number> | null };
type SettingsRow = {
  shipping_fee: number;
  free_shipping_above: number | null;
  gst_rate: number | string;
  legal_name: string;
  gstin: string;
  address: string;
  email: string;
  phone: string;
};
type CouponRow = { code: string; type: Coupon["type"]; value: number; min_order: number | null; active: boolean };
type OrderRow = {
  id: string;
  created_at: string;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  coupon_code: string | null;
  shipping: number;
  total: number;
  customer: Customer;
  company: Order["company"] | null;
  notes: string | null;
  payment: Order["payment"];
  status: OrderStatus;
  history: Order["history"];
  courier: string | null;
  tracking_number: string | null;
  internal_note: string | null;
};

const fromProductRow = (r: ProductRow): ProductOverride => ({
  price: r.price,
  stock: r.stock,
  hidden: r.hidden,
  variantPrices: r.variant_prices ?? undefined,
});

const fromSettingsRow = (r: SettingsRow): Settings => ({
  shippingFee: r.shipping_fee,
  freeShippingAbove: r.free_shipping_above,
  gstRate: Number(r.gst_rate),
  legalName: r.legal_name,
  gstin: r.gstin,
  address: r.address,
  email: r.email,
  phone: r.phone,
});

const fromCouponRow = (r: CouponRow): Coupon => ({ code: r.code, type: r.type, value: r.value, minOrder: r.min_order ?? undefined, active: r.active });

const fromOrderRow = (r: OrderRow): Order => ({
  id: r.id,
  createdAt: r.created_at,
  lines: r.lines,
  subtotal: r.subtotal,
  discount: r.discount,
  couponCode: r.coupon_code ?? undefined,
  shipping: r.shipping,
  total: r.total,
  customer: r.customer,
  company: r.company ?? undefined,
  notes: r.notes ?? undefined,
  payment: r.payment,
  status: r.status,
  history: r.history,
  courier: r.courier ?? undefined,
  trackingNumber: r.tracking_number ?? undefined,
  internalNote: r.internal_note ?? undefined,
});

/** Supabase errors carry a message; turn them into thrown Errors the pages can show. */
function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

/* ---------- API ---------- */

export const shop = {
  getState: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Prices, stock and settings: public, loaded for every visitor. */
  async loadCatalogue() {
    try {
      const [products, settings] = await Promise.all([
        supabase.from("product_settings").select("product_id, price, stock, hidden, variant_prices"),
        supabase.from("store_settings").select("*").eq("id", 1).single(),
      ]);
      const rows = check(products) as ProductRow[];
      set({
        overrides: Object.fromEntries(rows.map((r) => [r.product_id, fromProductRow(r)])),
        settings: fromSettingsRow(check(settings) as SettingsRow),
        status: { ...state.status, catalogue: "ready" },
      });
    } catch (error) {
      console.error("Could not load prices from the database", error);
      set({ status: { ...state.status, catalogue: "error" } });
    }
  },

  /** Orders and discount codes: admins only. */
  async loadAdmin() {
    set({ status: { ...state.status, admin: "loading" } });
    try {
      const [orders, coupons] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("coupons").select("code, type, value, min_order, active").order("code"),
      ]);
      set({
        orders: (check(orders) as OrderRow[]).map(fromOrderRow),
        coupons: (check(coupons) as CouponRow[]).map(fromCouponRow),
        status: { ...state.status, admin: "ready" },
      });
    } catch (error) {
      set({ status: { ...state.status, admin: "error" } });
      throw error;
    }
  },

  /** Forget admin-only data (after signing out). */
  clearAdmin() {
    set({ orders: [], coupons: [], status: { ...state.status, admin: "idle" } });
  },

  async setProductOverride(productId: string, patch: ProductOverride) {
    const current = state.overrides[productId] ?? {};
    const next = { ...current, ...patch };
    const row = check(
      await supabase
        .from("product_settings")
        .upsert({
          product_id: productId,
          price: next.price ?? null,
          stock: next.stock ?? null,
          hidden: Boolean(next.hidden),
          variant_prices: next.variantPrices ?? null,
          updated_at: new Date().toISOString(),
        })
        .select("product_id, price, stock, hidden, variant_prices")
        .single(),
    ) as ProductRow;
    set({ overrides: { ...state.overrides, [productId]: fromProductRow(row) } });
  },

  async updateOrder(id: string, patch: Partial<Pick<Order, "status" | "courier" | "trackingNumber" | "internalNote">>) {
    const order = state.orders.find((o) => o.id === id);
    if (!order) throw new Error("Order not found");
    const history = patch.status && patch.status !== order.status ? [...order.history, { status: patch.status, at: new Date().toISOString() }] : order.history;
    const row = check(
      await supabase
        .from("orders")
        .update({
          status: patch.status ?? order.status,
          courier: patch.courier ?? null,
          tracking_number: patch.trackingNumber ?? null,
          internal_note: patch.internalNote ?? null,
          history,
        })
        .eq("id", id)
        .select("*")
        .single(),
    ) as OrderRow;
    set({ orders: state.orders.map((o) => (o.id === id ? fromOrderRow(row) : o)) });
  },

  async upsertCoupon(coupon: Coupon) {
    const code = coupon.code.trim().toUpperCase();
    const row = check(
      await supabase
        .from("coupons")
        .upsert({ code, type: coupon.type, value: coupon.value, min_order: coupon.minOrder ?? null, active: coupon.active })
        .select("code, type, value, min_order, active")
        .single(),
    ) as CouponRow;
    const others = state.coupons.filter((c) => c.code !== code);
    set({ coupons: [...others, fromCouponRow(row)].sort((a, b) => a.code.localeCompare(b.code)) });
  },

  async deleteCoupon(code: string) {
    check(await supabase.from("coupons").delete().eq("code", code));
    set({ coupons: state.coupons.filter((c) => c.code !== code) });
  },

  async saveSettings(patch: Partial<Settings>) {
    const next = { ...state.settings, ...patch };
    const row = check(
      await supabase
        .from("store_settings")
        .update({
          shipping_fee: next.shippingFee,
          free_shipping_above: next.freeShippingAbove,
          gst_rate: next.gstRate,
          legal_name: next.legalName,
          gstin: next.gstin,
          address: next.address,
          email: next.email,
          phone: next.phone,
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1)
        .select("*")
        .single(),
    ) as SettingsRow;
    set({ settings: fromSettingsRow(row) });
  },

  /**
   * Online checkout records orders here once Razorpay is connected. Until then (ONLINE_PAYMENTS off)
   * customers order on WhatsApp, and only admins can add orders.
   */
  async createOrder(input: Omit<Order, "id" | "createdAt" | "status" | "history">): Promise<Order> {
    const now = new Date();
    const ymd = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(2).replace(/-/g, "");
    const id = `AYRA-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
    const row = check(
      await supabase
        .from("orders")
        .insert({
          id,
          created_at: now.toISOString(),
          lines: input.lines,
          subtotal: input.subtotal,
          discount: input.discount,
          coupon_code: input.couponCode ?? null,
          shipping: input.shipping,
          total: input.total,
          customer: input.customer,
          company: input.company ?? null,
          notes: input.notes ?? null,
          payment: input.payment,
          status: "placed",
          history: [{ status: "placed", at: now.toISOString() }],
        })
        .select("*")
        .single(),
    ) as OrderRow;
    const order = fromOrderRow(row);
    set({ orders: [order, ...state.orders] });
    return order;
  },
};

// Every visitor needs current prices: start loading as soon as the app starts.
void shop.loadCatalogue();

/** Subscribe to a slice of shop state. Return stored slices (not new objects) so renders stay stable. */
export function useShop<T>(selector: (s: ShopState) => T): T {
  return useSyncExternalStore(shop.subscribe, () => selector(shop.getState()));
}
