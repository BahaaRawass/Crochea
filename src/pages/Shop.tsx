import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { shopViewKey, useShopData, type ShopCatalog } from "../hooks/useShopData";
import { u } from "../components/home/layout";
import { CardRow, AllArrivals, AllBackground, MoreProducts } from "../components/shop/ShopSections";
import ShopFilters from "../components/shop/ShopFilters";
import ShopHero, { FeaturedArrow } from "../components/shop/ShopHero";
import { SHOP_SLOTS } from "../components/shop/slots";
import { ALL_FRAME_HEIGHT, CATEGORY_VIEWS, FOOTER_HEIGHT } from "../components/shop/views";
import { BUTTON_SPACE, BUTTON_TOP, MORE_STEP, extraRowsHeight, moreSlot } from "../components/shop/moreGrid";
import { useShopProducts } from "../hooks/useShopProducts";
import type { ShopShowcaseItem } from "../types/shop";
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

/** Gap kept between the sticky header and the filter row. */
const FILTER_GAP = 24;

const noItems: ShopShowcaseItem[] = [];

export default function Shop() {
  const [searchParams] = useSearchParams();
  const categoryId = readCategoryId(searchParams.get("category"));
  const { Categories } = useCategories();
  const { ShopItems, Catalog, Loading, Error } = useShopData(categoryId);
  const filtersRef = useRef<HTMLElement>(null);

  const category = Categories.find((item) => item.id === categoryId);
  useDocumentTitle(category?.name ? `Shop · ${category.name}` : "Shop");

  // Arriving from another page with a category already picked (e.g. a Home
  // category tile): show the filter row and its products. Clicking a filter on
  // this page changes only the products, so the page does not move.
  const arrivedWith = useRef(categoryId);
  useEffect(() => {
    if (arrivedWith.current === null) return;
    const filters = filtersRef.current;
    if (!filters) return;
    const header = document.querySelector<HTMLElement>(".crochea-header");
    const headerHeight = header?.offsetHeight ?? 0;
    const top = filters.getBoundingClientRect().top + window.scrollY - headerHeight - FILTER_GAP;
    window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
  }, []);

  const preview = useCallback((id: number | null) => preloadView(Catalog, id), [Catalog]);

  // The page always keeps the "All" design (hero, featured bag, filters);
  // a filter only swaps the products in the grid and the new arrivals.
  const slots = SHOP_SLOTS.all;
  const featured = Catalog?.all?.featured ?? noItems;
  const viewKey = shopViewKey(categoryId);

  // "Load more": the rest of this filter's products, 8 more per click.
  const products = useShopProducts();
  const [more, setMore] = useState({ view: viewKey, count: 0 });
  const shownMore = more.view === viewKey ? more.count : 0;
  const rest = useMemo(() => {
    const inGrid = new Set(ShopItems.grid.map((item) => item.product.id));
    return products
      .filter((product) => (categoryId === null || product.category_id === categoryId) && !inGrid.has(product.id))
      .map(
        ({ id, name, price, images }, index): ShopShowcaseItem => ({
          section: "grid",
          position: ShopItems.grid.length + index + 1,
          image: images?.[0] ?? null,
          product: { id, name, price, images },
        }),
      );
  }, [products, categoryId, ShopItems.grid]);
  const extra = Loading ? [] : rest.slice(0, shownMore);
  const hasMore = !Loading && rest.length > extra.length;
  const rowsHeight = extraRowsHeight(slots.grid.length + extra.length);
  const shift = rowsHeight + (hasMore || extra.length > 0 ? BUTTON_SPACE : 0);
  const extraSlots = extra.map((_, index) => moreSlot(slots.grid, index));

  return (
    <div className="shop" aria-busy={Loading}>
      {/* The canvas starts at the top of the Figma frame, under the sticky header. */}
      <div className="shop__canvas" style={{ height: u(ALL_FRAME_HEIGHT - FOOTER_HEIGHT + shift) }}>
        <div className="shop__view">
          <ShopHero />
          <CardRow slots={slots.featured} items={featured} loading={Loading} />
          <FeaturedArrow />
          <AllBackground shift={shift} />
          <ShopFilters ref={filtersRef} categories={Categories} activeId={categoryId} x={223} y={1378} onPreview={preview} />
          {/* Keyed by the filter so the new products float in. */}
          <section key={`grid-${viewKey}`} aria-label={`${category?.name ?? "All"} products`} aria-live="polite">
            <CardRow slots={slots.grid} items={ShopItems.grid} loading={Loading} />
            <MoreProducts
              items={extra}
              slots={extraSlots}
              hasMore={hasMore}
              top={BUTTON_TOP + rowsHeight}
              onMore={() => setMore({ view: viewKey, count: shownMore + MORE_STEP })}
            />
          </section>
          <AllArrivals key={`arrivals-${viewKey}`} slots={slots.arrivals} items={ShopItems.arrivals} loading={Loading} shift={shift} />
        </div>
      </div>
      {Error && (
        <p className="shop__error" role="alert">
          {Error}
        </p>
      )}
    </div>
  );
}
