import { useMemo, useState } from "react";
import { MessageCircle, Search, SlidersHorizontal, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import ProductCard from "@/components/ProductCard";
import { categories, getWhatsAppQuoteLink } from "@/data/products";
import type { ShopProduct } from "@/shop/catalog";

type Sort = "featured" | "price-asc" | "price-desc" | "name";
type PriceBand = "any" | "under-500" | "500-999" | "1000-plus";

const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

const PRICE_BANDS: { value: PriceBand; label: string; test: (p: number) => boolean }[] = [
  { value: "any", label: "Any price", test: () => true },
  { value: "under-500", label: "Under ₹500", test: (p) => p < 500 },
  { value: "500-999", label: "₹500 – ₹999", test: (p) => p >= 500 && p < 1000 },
  { value: "1000-plus", label: "₹1,000 and above", test: (p) => p >= 1000 },
];

type CatalogueProps = {
  products: ShopProduct[];
  activeCategory: string;
  onCategory: (category: string) => void;
};

/** The shop grid: category sidebar, search, sort, availability and price filters. */
const Catalogue = ({ products, activeCategory, onCategory }: CatalogueProps) => {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [buyableOnly, setBuyableOnly] = useState(false);
  const [band, setBand] = useState<PriceBand>("any");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const counts = useMemo(() => {
    const map = new Map<string, number>([["All", products.length]]);
    products.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + 1));
    return map;
  }, [products]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bandTest = PRICE_BANDS.find((b) => b.value === band)!.test;
    const list = products.filter(
      (p) =>
        (activeCategory === "All" || p.category === activeCategory) &&
        (!buyableOnly || p.purchasable) &&
        (band === "any" || (p.price != null && bandTest(p.price))) &&
        (!q || `${p.name} ${p.material} ${p.category}`.toLowerCase().includes(q)),
    );
    const priced = (p: ShopProduct, fallback: number) => p.price ?? fallback;
    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => priced(a, Infinity) - priced(b, Infinity));
      case "price-desc":
        return [...list].sort((a, b) => priced(b, -Infinity) - priced(a, -Infinity));
      case "name":
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default:
        // Ready-to-buy pieces first, keeping the catalogue's own order within each group.
        return [...list.filter((p) => p.purchasable), ...list.filter((p) => !p.purchasable)];
    }
  }, [products, activeCategory, buyableOnly, band, query, sort]);

  const activeChips = [
    activeCategory !== "All" && { label: activeCategory, clear: () => onCategory("All") },
    buyableOnly && { label: "Buy online now", clear: () => setBuyableOnly(false) },
    band !== "any" && { label: PRICE_BANDS.find((b) => b.value === band)!.label, clear: () => setBand("any") },
    query.trim() && { label: `“${query.trim()}”`, clear: () => setQuery("") },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const clearAll = () => {
    onCategory("All");
    setBuyableOnly(false);
    setBand("any");
    setQuery("");
  };

  const heading = activeCategory === "All" ? "All products" : activeCategory;

  const refineFilters = (
    <>
      <fieldset>
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">Availability</legend>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/80">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-[hsl(var(--primary))]"
            checked={buyableOnly}
            onChange={(e) => setBuyableOnly(e.target.checked)}
          />
          Buy online now
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">{products.filter((p) => p.purchasable).length}</span>
        </label>
      </fieldset>
      <fieldset className="mt-7">
        <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">Price</legend>
        <div className="grid gap-2.5">
          {PRICE_BANDS.map((b) => (
            <label key={b.value} className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/80">
              <input
                type="radio"
                name="price-band"
                className="h-4 w-4 accent-[hsl(var(--primary))]"
                checked={band === b.value}
                onChange={() => setBand(b.value)}
              />
              {b.label}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );

  return (
    <section id="catalogue" className="scroll-mt-16 border-t border-[hsl(30_20%_88%)] bg-[hsl(36_33%_97%)] pb-20 pt-10 md:scroll-mt-20 md:pb-28 md:pt-14">
      <div className="mx-auto max-w-[1400px] px-4 md:px-8">
        {/* Title row */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-[hsl(30_20%_88%)] pb-6">
          <div>
            <p className="text-xs text-muted-foreground">
              Shop <span className="mx-1.5">/</span> <span className="text-foreground">{heading}</span>
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">{heading}</h2>
          </div>
          <p className="text-sm text-muted-foreground">Handcrafted in Rajasthan · Prices include GST · Delivered across India</p>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[232px_1fr]">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-1 [scrollbar-width:thin]">
              <nav aria-label="Categories">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">Categories</p>
                <ul className="grid gap-0.5">
                  {categories
                    .filter((c) => counts.get(c))
                    .map((c) => (
                      <li key={c}>
                        <button
                          type="button"
                          onClick={() => onCategory(c)}
                          aria-current={activeCategory === c ? "true" : undefined}
                          className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors ${
                            activeCategory === c ? "bg-primary font-medium text-primary-foreground" : "text-foreground/75 hover:bg-[hsl(35_25%_92%)] hover:text-foreground"
                          }`}
                        >
                          {c === "All" ? "All products" : c}
                          <span className={`text-xs tabular-nums ${activeCategory === c ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{counts.get(c)}</span>
                        </button>
                      </li>
                    ))}
                </ul>
              </nav>
              <div className="mt-8 border-t border-[hsl(30_20%_88%)] pt-7">{refineFilters}</div>
              <div className="mt-8 rounded-lg bg-primary p-5 text-primary-foreground">
                <p className="font-heading text-base font-semibold leading-snug">Ordering for a team or event?</p>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">Ask us for bulk and corporate gifting prices.</p>
                <a
                  href={getWhatsAppQuoteLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-[hsl(36_33%_97%)] px-4 text-[13px] font-medium text-primary transition hover:bg-white"
                >
                  <MessageCircle size={15} /> Get a bulk quote
                </a>
              </div>
            </div>
          </aside>

          <div className="min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-auto sm:min-w-[200px] sm:flex-1">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search lamps, trays, organisers…"
                  className="h-11 w-full rounded-full border border-[hsl(30_20%_85%)] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                  aria-label="Search products"
                />
              </div>
              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[hsl(30_20%_85%)] bg-white px-4 text-sm font-medium sm:flex-none lg:hidden"
              >
                <SlidersHorizontal size={15} /> Filters
                {(buyableOnly || band !== "any") && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
              </button>
              <label className="flex flex-1 items-center gap-2 text-sm text-muted-foreground sm:flex-none">
                <span className="hidden sm:inline">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="h-11 w-full rounded-full border border-[hsl(30_20%_85%)] bg-white px-4 pr-8 text-sm text-foreground outline-none focus:border-primary sm:w-auto"
                  aria-label="Sort products"
                >
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Categories (phone and tablet) */}
            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
              {categories
                .filter((c) => counts.get(c))
                .map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onCategory(c)}
                    className={`shrink-0 rounded-full border px-4 py-2 text-[13px] transition-colors ${
                      activeCategory === c ? "border-primary bg-primary font-medium text-primary-foreground" : "border-[hsl(30_20%_85%)] bg-white text-foreground/75"
                    }`}
                  >
                    {c === "All" ? "All" : c} <span className="tabular-nums opacity-60">{counts.get(c)}</span>
                  </button>
                ))}
            </div>

            {/* Result count and active filters */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-1 text-muted-foreground">
                <span className="font-medium text-foreground tabular-nums">{results.length}</span> {results.length === 1 ? "product" : "products"}
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1 rounded-full bg-[hsl(35_25%_90%)] py-1 pl-3 pr-2 text-xs text-foreground hover:bg-[hsl(35_25%_86%)]"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label} <X size={12} />
                </button>
              ))}
              {activeChips.length > 1 && (
                <button type="button" onClick={clearAll} className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                  Clear all
                </button>
              )}
            </div>

            {/* Grid */}
            {results.length > 0 ? (
              <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 2xl:grid-cols-4">
                {results.map((product) => (
                  <li key={product.id}>
                    <ProductCard product={product} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 rounded-lg border border-dashed border-[hsl(30_20%_82%)] bg-white px-6 py-16 text-center">
                <p className="font-medium text-foreground">No products match these filters.</p>
                <p className="mt-1 text-sm text-muted-foreground">Try another search, or tell us what you're looking for on WhatsApp.</p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  <button type="button" onClick={clearAll} className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">
                    Clear filters
                  </button>
                  <a
                    href={getWhatsAppQuoteLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-white px-5 text-sm font-medium"
                  >
                    <MessageCircle size={15} /> Ask on WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters (phone and tablet) */}
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
          <SheetHeader className="text-left">
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="mt-6">{refineFilters}</div>
          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setBuyableOnly(false);
                setBand("any");
              }}
              className="h-11 flex-1 rounded-full border border-border text-sm font-medium"
            >
              Reset
            </button>
            <button type="button" onClick={() => setFiltersOpen(false)} className="h-11 flex-1 rounded-full bg-primary text-sm font-medium text-primary-foreground">
              Show {results.length} {results.length === 1 ? "product" : "products"}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
};

export default Catalogue;
