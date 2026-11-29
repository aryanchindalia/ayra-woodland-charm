import { useMemo } from "react";
import { products, type Product } from "@/data/products";
import { useShop, type ProductOverride } from "./backend";

/**
 * Starting prices in ₹ including GST: AYRA's Amazon.in prices (before coupons) where the product is
 * listed there, otherwise prices set by AYRA. Products not listed here show "Price on request" and a
 * WhatsApp quote button until a price is set in Admin → Products.
 */
export const BASE_PRICES: Record<string, number> = {
  l3: 1275, // The Woven Weaver
  l5: 1399, // The Jaali Jewel
  l7: 1249, // The Azure Prism
  l8: 929, // The Timber Tesla
  l9: 975, // The Rattan Radiance
  l4: 749, // The Jute Junction
  l1: 699, // The Ember Arch
  l2: 675, // The Luminous Lattice
  p1: 999, // Golden Floral Print Tray
  p2: 899, // Dark Sea Green Print Tray
  tr1: 620, // Camel Print Tray
  p4: 499, // Purple Print Tray
  t6: 439, // Apple Tray / Platter
  k3: 439, // Wooden Rolling Pin & Board Set
  o1: 429, // Dining Table Organizer
  o2: 429, // Wooden Table Organizer
  l6: 1050, // The Glow Weave (set by AYRA)
  // Set by AYRA for products not on Amazon (30 Nov 2026)
  k1: 549, // Rectangular Wooden Chopper Board
  k2: 599, // Oval Wooden Chopper Board
  t3: 799, // Classic Wooden Tray
  t5: 599, // Oval Wooden Tray / Platter
  o3: 1299, // Office Organizer with Drawer
  o4: 649, // Office Organizer with Slots
  o5: 449, // Cup Plate Stand
  o6: 399, // Wooden Pen Stand
  o7: 349, // Minimal Wooden Pen Stand
  u1: 449, // Wooden Tissue Paper Box
  u2: 399, // Wooden Tissue Paper Stand
  u3: 549, // Round Lid Storage Box
  b1: 499, // Wooden Shot Glass Stand
  tr2: 549, // Bandhej Print Tray
  tr3: 620, // Traditional Wedding Print Tray
  p3: 699, // White Multicolor Print Tray
};

export type Variant = { id: string; label: string; note?: string; price: number };

/**
 * Products sold in more than one size or style; the customer picks one on the product page.
 * Prices from AYRA's Amazon listings. Products listed here take their price from the options.
 */
export const VARIANTS: Record<string, { name: string; options: Variant[] }> = {
  t1: {
    name: "Size",
    options: [
      { id: "small", label: "Small", note: "29 × 11.5 cm", price: 349 },
      { id: "large", label: "Large", note: "35 × 14 cm", price: 449 },
    ],
  },
  t4: {
    name: "Size",
    options: [
      { id: "small", label: "Small", note: "29.5 × 20 cm", price: 625 },
      { id: "medium", label: "Medium", note: "35.5 × 25 cm", price: 900 },
      { id: "large", label: "Large", note: "41 × 30.5 cm", price: 1050 },
    ],
  },
  d2: {
    name: "Style",
    options: [
      { id: "dhoop", label: "Dhoop & agarbatti stand", price: 269 },
      { id: "tall", label: "Tall agarbatti stand", price: 279 },
    ],
  },
};

export type ShopProduct = Product & {
  slug: string;
  /** The product's price, or its lowest option price when it has options. */
  price: number | null;
  /** Sizes or styles to choose from (empty when the product has none). */
  options: Variant[];
  optionName: string;
  /** null = made to order / not tracked */
  stock: number | null;
  hidden: boolean;
  purchasable: boolean;
};

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function buildCatalog(overrides: Record<string, ProductOverride>): ShopProduct[] {
  return products.map((product) => {
    const override = overrides[product.id] ?? {};
    const variant = VARIANTS[product.id];
    const options = (variant?.options ?? [])
      .map((o) => ({ ...o, price: override.variantPrices?.[o.id] ?? o.price }))
      .filter((o) => o.price > 0);
    const price = variant
      ? options.length
        ? Math.min(...options.map((o) => o.price))
        : null
      : override.price !== undefined
        ? override.price
        : (BASE_PRICES[product.id] ?? null);
    const stock = override.stock ?? null;
    const hidden = Boolean(override.hidden);
    return {
      ...product,
      slug: slugify(product.name),
      price,
      options,
      optionName: variant?.name ?? "Option",
      stock,
      hidden,
      purchasable: price != null && price > 0 && !hidden && (stock == null || stock > 0),
    };
  });
}

export function useCatalog() {
  const overrides = useShop((s) => s.overrides);
  return useMemo(() => buildCatalog(overrides), [overrides]);
}
