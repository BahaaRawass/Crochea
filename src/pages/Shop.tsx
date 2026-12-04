import { useSearchParams } from "react-router-dom";
import { useCategories } from "../hooks/useCategories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useShopData } from "../hooks/useShopData";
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

export default function Shop() {
  const [searchParams] = useSearchParams();
  const categoryId = readCategoryId(searchParams.get("category"));
  const { Categories } = useCategories();
  const { ShopItems, Loading, Error } = useShopData(categoryId);

  const category = Categories.find((item) => item.id === categoryId);
  useDocumentTitle(category?.name ? `Shop · ${category.name}` : "Shop");

  const view = categoryId === null ? null : CATEGORY_VIEWS[categoryId];
  const slots = SHOP_SLOTS[categoryId === null ? "all" : String(categoryId)];
  const frameHeight = view ? view.frameHeight : ALL_FRAME_HEIGHT;

  return (
    <div className="shop" aria-busy={Loading}>
      {/* The canvas starts at the top of the Figma frame, under the sticky header. */}
      <div className="shop__canvas" style={{ height: u(frameHeight - FOOTER_HEIGHT) }}>
        {view ? (
          <>
            <CategoryBackground view={view} />
            <h1 className="shop__visually-hidden">{category?.name ?? "Shop"}</h1>
            <ShopFilters categories={Categories} activeId={categoryId} x={227} y={203} />
            <section aria-label={`${category?.name ?? "Category"} products`}>
              <CardRow slots={slots.grid} items={ShopItems.grid} />
            </section>
            <SimilarItems slots={slots.similar} items={ShopItems.similar} />
            <CategoryArrivals view={view} slots={slots.arrivals} items={ShopItems.arrivals} />
          </>
        ) : (
          <>
            <ShopHero />
            <CardRow slots={slots.featured} items={ShopItems.featured} />
            <FeaturedArrow />
            <AllBackground />
            <ShopFilters categories={Categories} activeId={null} x={223} y={1378} />
            <section aria-label="All products">
              <CardRow slots={slots.grid} items={ShopItems.grid} />
            </section>
            <AllArrivals slots={slots.arrivals} items={ShopItems.arrivals} />
          </>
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
