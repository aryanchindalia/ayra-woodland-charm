import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { categories } from "@/data/products";
import CraftHero from "@/components/hero/CraftHero";
import Catalogue from "@/components/shop/Catalogue";
import { useCatalog } from "@/shop/catalog";

const scrollToCatalogue = () =>
  requestAnimationFrame(() =>
    document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" }),
  );

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");
  // Read from the URL so a card click in the hero (or a shared link) updates the filter.
  const activeCategory = requestedCategory && categories.includes(requestedCategory) ? requestedCategory : "All";
  const location = useLocation();
  const catalog = useCatalog();

  // The header's "Catalogue" link lands here as /products#catalogue.
  useEffect(() => {
    if (location.hash === "#catalogue") scrollToCatalogue();
  }, [location.hash, location.key]);

  const visible = catalog.filter((p) => !p.hidden);

  const handleCategory = (cat: string) => {
    if (cat === "All") {
      setSearchParams({}, { preventScrollReset: true });
    } else {
      setSearchParams({ category: cat }, { preventScrollReset: true });
    }
  };

  const pickFromHero = (cat: string) => {
    handleCategory(cat);
    scrollToCatalogue();
  };

  return (
    <div>
      <CraftHero onPickCategory={pickFromHero} />
      <Catalogue products={visible} activeCategory={activeCategory} onCategory={handleCategory} />
    </div>
  );
};

export default ProductsPage;
