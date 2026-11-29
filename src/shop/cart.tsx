import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCatalog, type ShopProduct, type Variant } from "./catalog";

type CartItem = { productId: string; variantId?: string; qty: number };

/** One cart line. `key` identifies it (product plus chosen size or style); `name` includes the option. */
export type CartLine = {
  key: string;
  product: ShopProduct;
  variant?: Variant;
  name: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  /** Adds a product (and the chosen option, for products with sizes or styles). */
  add: (productId: string, qty?: number, openDrawer?: boolean, variantId?: string) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const KEY = "ayra-cart-v1";
const MAX_QTY = 99;
const CartContext = createContext<CartContextValue | null>(null);

const itemKey = (productId: string, variantId?: string) => (variantId ? `${productId}:${variantId}` : productId);

function loadCart(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.productId === "string" && i.qty > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [isOpen, setOpen] = useState(false);
  const catalog = useCatalog();

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  // Lines only include products that can still be bought (price set, in stock, visible, option still offered).
  const lines = useMemo<CartLine[]>(
    () =>
      items.flatMap((item) => {
        const product = catalog.find((p) => p.id === item.productId);
        if (!product || !product.purchasable || product.price == null) return [];
        const variant = product.options.length ? product.options.find((o) => o.id === item.variantId) : undefined;
        if (product.options.length && !variant) return [];
        const unitPrice = variant ? variant.price : product.price;
        const qty = product.stock != null ? Math.min(item.qty, product.stock) : item.qty;
        return [
          {
            key: itemKey(product.id, variant?.id),
            product,
            variant,
            name: variant ? `${product.name} – ${variant.label}` : product.name,
            unitPrice,
            qty,
            lineTotal: unitPrice * qty,
          },
        ];
      }),
    [items, catalog],
  );

  const add = useCallback((productId: string, qty = 1, openDrawer = true, variantId?: string) => {
    const key = itemKey(productId, variantId);
    setItems((current) => {
      const existing = current.find((i) => itemKey(i.productId, i.variantId) === key);
      if (existing) return current.map((i) => (i === existing ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i));
      return [...current, { productId, variantId, qty: Math.min(MAX_QTY, qty) }];
    });
    if (openDrawer) setOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((current) =>
      qty <= 0
        ? current.filter((i) => itemKey(i.productId, i.variantId) !== key)
        : current.map((i) => (itemKey(i.productId, i.variantId) === key ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)),
    );
  }, []);

  const remove = useCallback((key: string) => setItems((current) => current.filter((i) => itemKey(i.productId, i.variantId) !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.lineTotal, 0),
      isOpen,
      setOpen,
      add,
      setQty,
      remove,
      clear,
    }),
    [lines, isOpen, add, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
