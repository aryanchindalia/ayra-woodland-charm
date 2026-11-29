import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronRight, Hammer, MessageCircle, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { getWhatsAppLink } from "@/data/products";
import { PRODUCT_DETAILS } from "@/data/productDetails";
import ProductCard from "@/components/ProductCard";
import QuantityStepper from "@/components/shop/QuantityStepper";
import { useCatalog } from "@/shop/catalog";
import { useCart } from "@/shop/cart";
import { formatINR } from "@/shop/pricing";
import { ONLINE_PAYMENTS } from "@/shop/config";

const ProductDetailPage = () => {
  const { slug } = useParams();
  const catalog = useCatalog();
  const product = catalog.find((p) => p.slug === slug && !p.hidden);
  const { add } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [optionId, setOptionId] = useState<string>();

  if (!product) {
    return (
      <div className="container mx-auto px-4 pb-24 pt-32 text-center">
        <h1 className="font-heading text-3xl font-bold">Product not found</h1>
        <p className="mt-3 text-muted-foreground">It may have been renamed or removed.</p>
        <Link to="/products#catalogue" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
          Browse all products
        </Link>
      </div>
    );
  }

  const related = catalog.filter((p) => p.category === product.category && p.id !== product.id && !p.hidden).slice(0, 4);
  const maxQty = product.stock ?? 99;
  const lowStock = product.stock != null && product.stock > 0 && product.stock <= 5;
  const details = PRODUCT_DETAILS[product.id];
  const option = product.options.find((o) => o.id === optionId) ?? product.options[0];
  const shownPrice = option ? option.price : product.price;
  const size = details?.specs.find((s) => s.label === "Dimensions" || s.label === "Sizes");

  return (
    <div className="pb-24 pt-24 md:pt-28">
      <div className="container mx-auto px-4">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/products#catalogue" className="hover:text-foreground">Products</Link>
          <ChevronRight size={12} />
          <Link to={`/products?category=${encodeURIComponent(product.category)}#catalogue`} className="hover:text-foreground">
            {product.category}
          </Link>
          <ChevronRight size={12} />
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid gap-10 md:grid-cols-2 md:gap-16">
          <div className="overflow-hidden rounded-lg bg-card">
            <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
          </div>

          <div className="flex flex-col">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-copper">{product.category}</p>
            <h1 className="mt-3 font-heading text-3xl font-bold leading-tight md:text-5xl">{product.name}</h1>

            <div className="mt-5 flex items-baseline gap-3">
              {shownPrice != null ? (
                <>
                  <span className="text-3xl font-semibold tabular-nums">{formatINR(shownPrice)}</span>
                  <span className="text-sm text-muted-foreground">Inclusive of all taxes</span>
                </>
              ) : (
                <span className="text-xl font-medium text-muted-foreground">Price on request</span>
              )}
            </div>

            <p className="mt-6 text-base leading-relaxed text-muted-foreground">{product.description}</p>

            <dl className="mt-6 grid grid-cols-[110px_1fr] gap-y-2 border-y border-border py-5 text-sm">
              <dt className="text-muted-foreground">Material</dt>
              <dd>{product.material}</dd>
              {size && (
                <>
                  <dt className="text-muted-foreground">{size.label === "Sizes" ? "Sizes" : "Size"}</dt>
                  <dd>{size.value}</dd>
                </>
              )}
              <dt className="text-muted-foreground">Availability</dt>
              <dd>
                {product.stock === 0
                  ? "Out of stock"
                  : lowStock
                    ? `Only ${product.stock} left`
                    : product.stock != null
                      ? "In stock"
                      : "Made to order"}
              </dd>
            </dl>

            {product.purchasable && product.options.length > 1 && (
              <fieldset className="mt-6">
                <legend className="mb-2.5 text-sm font-medium">
                  {product.optionName}: <span className="font-normal text-muted-foreground">{option?.label}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.options.map((o) => {
                    const selected = o.id === option?.id;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setOptionId(o.id)}
                        aria-pressed={selected}
                        className={`rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${
                          selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-white hover:border-primary/50"
                        }`}
                      >
                        <span className="block font-medium">{o.label}</span>
                        <span className="block text-xs text-muted-foreground">
                          {o.note ? `${o.note} · ` : ""}
                          {formatINR(o.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {product.purchasable ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} max={maxQty} onChange={setQty} />
                <button
                  type="button"
                  onClick={() => add(product.id, qty, true, option?.id)}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition hover:bg-walnut-light"
                >
                  <ShoppingBag size={16} /> Add to cart
                </button>
                <button
                  type="button"
                  onClick={() => {
                    add(product.id, qty, false, option?.id);
                    navigate("/checkout");
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-full border border-primary px-6 text-sm font-medium text-primary transition hover:bg-primary hover:text-primary-foreground"
                >
                  Buy now
                </button>
              </div>
            ) : (
              <p className="mt-6 rounded-md bg-card px-4 py-3 text-sm text-muted-foreground">
                {product.stock === 0
                  ? "This piece is out of stock right now. Message us and we'll tell you when it's back."
                  : "Online ordering for this piece opens soon. Message us for the price and delivery details."}
              </p>
            )}

            <a
              href={getWhatsAppLink(product.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[hsl(142,70%,35%)] px-6 text-sm font-medium text-white transition hover:bg-[hsl(142,70%,30%)]"
            >
              <MessageCircle size={16} /> {product.purchasable ? "Bulk or corporate order? Ask on WhatsApp" : "Get a quote on WhatsApp"}
            </a>

            <ul className="mt-8 grid gap-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-3"><Hammer size={18} className="text-copper" /> Handcrafted by skilled artisans in Rajasthan</li>
              <li className="flex items-center gap-3"><Truck size={18} className="text-copper" /> Delivered across India</li>
              <li className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-copper" /> {ONLINE_PAYMENTS ? "Secure payment by UPI, card or netbanking" : "Order on WhatsApp: we confirm delivery and payment with you"}
              </li>
            </ul>
          </div>
        </div>

        {details && (
          <section aria-label="Product details" className="mt-20 grid gap-12 border-t border-border pt-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <h2 className="font-heading text-2xl font-bold md:text-3xl">About this item</h2>
              <ul className="mt-6 grid gap-4">
                {details.highlights.map((h, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
                    <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-copper" />
                    <span className="text-muted-foreground">
                      {h.title && <span className="font-semibold text-foreground">{h.title}: </span>}
                      {h.text}
                    </span>
                  </li>
                ))}
              </ul>

              {details.description.length > 0 && (
                <>
                  <h2 className="mt-12 font-heading text-2xl font-bold md:text-3xl">Description</h2>
                  <div className="mt-5 grid gap-4 text-[15px] leading-relaxed text-muted-foreground">
                    {details.description.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-heading text-2xl font-bold md:text-3xl">Specifications</h2>
              <dl className="mt-6 overflow-hidden rounded-lg border border-border bg-white text-sm">
                {details.specs.map((spec, i) => (
                  <div key={spec.label} className={`grid grid-cols-[130px_1fr] gap-4 px-4 py-3 ${i % 2 ? "" : "bg-card/50"}`}>
                    <dt className="text-muted-foreground">{spec.label}</dt>
                    <dd className="text-foreground">{spec.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-muted-foreground">Handmade from natural wood, so grain, colour and size can vary slightly from piece to piece.</p>
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-24">
            <h2 className="mb-8 font-heading text-2xl font-bold md:text-3xl">More {product.category.toLowerCase()}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
