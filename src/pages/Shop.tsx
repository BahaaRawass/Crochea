import { useCallback, useLayoutEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { shopViewKey, useShopData, type ShopCatalog } from "../hooks/useShopData";
import { u } from "../components/home/layout";
import { CardRow, AllArrivals, AllBackground, CategoryArrivals, CategoryBackground, SimilarItems } from "../components/shop/ShopSections";
import ShopFilters from "../components/shop/ShopFilters";
import ShopHero, { FeaturedArrow } from "../components/shop/ShopHero";
import { SHOP_SLOTS } from "../components/shop/slots";
import { ALL_FRAME_HEIGHT, CATEGORY_VIEWS, FOOTER_HEIGHT } from "../components/shop/views";
import "../pages/Home.css";
import "./Shop.css";

/** `?category=<id>` picks a category view; anything else shows "All". */
function readCategoryId(value: string | null) {
  const id = Number(value);
  return value !== null && Number.isInteger(id) && id in CATEGORY_VIEWS ? id : null;
}

/** Start downloading the photos of a view before it is opened. */
const preloaded = new Set<string>();
function preloadView(catalog: ShopCatalog | null, categoryId: number | null) {
  const items = catalog?.[shopViewKey(categoryId)];
  if (!items) return;
  for (const item of Object.values(items).flat()) {
    const src = item.image ?? item.product.images?.[0];
    if (src && !preloaded.has(src)) {
      preloaded.add(src);
      new Image().src = src;
    }
  }
}

/** Gap kept between the sticky header and the filter row after switching views. */
const FILTER_GAP = 24;

export default function Shop() {
  const [searchParams] = useSearchParams();
  const categoryId = readCategoryId(searchParams.get("category"));
  const { Categories } = useCategories();
  const { ShopItems, Catalog, Loading, Error } = useShopData(categoryId);
  const filtersRef = useRef<HTMLElement>(null);
  const shownCategory = useRef(categoryId);

  const category = Categories.find((item) => item.id === categoryId);
  useDocumentTitle(category?.name ? `Shop · ${category.name}` : "Shop");

  // After switching filters, bring the filter row (and the products under it)
  // into view instead of keeping the old scroll position.
  useLayoutEffect(() => {
    if (shownCategory.current === categoryId) return;
    shownCategory.current = categoryId;

    const filters = filtersRef.current;
    if (!filters) return;
    const header = document.querySelector<HTMLElement>(".crochea-header");
    const headerHeight = header?.offsetHeight ?? 0;
    const top = filters.getBoundingClientRect().top + window.scrollY - headerHeight - FILTER_GAP;
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  }, [categoryId]);

  const preview = useCallback((id: number | null) => preloadView(Catalog, id), [Catalog]);

  const view = categoryId === null ? null : CATEGORY_VIEWS[categoryId];
  const slots = SHOP_SLOTS[shopViewKey(categoryId)];
  const frameHeight = view ? view.frameHeight : ALL_FRAME_HEIGHT;

  return (
    <div className="shop" aria-busy={Loading}>
      {/* The canvas starts at the top of the Figma frame, under the sticky header. */}
      <div className="shop__canvas" style={{ height: u(frameHeight - FOOTER_HEIGHT) }}>
        {view ? (
          <div key={categoryId} className="shop__view">
            <CategoryBackground view={view} />
            <h1 className="shop__visually-hidden">{category?.name ?? "Shop"}</h1>
            <ShopFilters ref={filtersRef} categories={Categories} activeId={categoryId} x={227} y={203} onPreview={preview} />
            <section aria-label={`${category?.name ?? "Category"} products`}>
              <CardRow slots={slots.grid} items={ShopItems.grid} loading={Loading} />
            </section>
            <SimilarItems slots={slots.similar} items={ShopItems.similar} loading={Loading} />
            <CategoryArrivals view={view} slots={slots.arrivals} items={ShopItems.arrivals} loading={Loading} />
          </div>
        ) : (
          <div key="all" className="shop__view">
            <ShopHero />
            <CardRow slots={slots.featured} items={ShopItems.featured} loading={Loading} />
            <FeaturedArrow />
            <AllBackground />
            <ShopFilters ref={filtersRef} categories={Categories} activeId={null} x={223} y={1378} onPreview={preview} />
            <section aria-label="All products">
              <CardRow slots={slots.grid} items={ShopItems.grid} loading={Loading} />
            </section>
            <AllArrivals slots={slots.arrivals} items={ShopItems.arrivals} loading={Loading} />
          </div>
        )}
      </div>
      {Error && (
        <p className="shop__error" role="alert">
          {Error}
        </p>
      )}
    </div>
  );
}
