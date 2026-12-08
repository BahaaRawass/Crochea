import { useLayoutEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useProductDetails } from "../hooks/useProductDetails";
import { shopViewKey, useShopData, type ShopCatalog } from "../hooks/useShopData";
import { u } from "../components/home/layout";
import CrochetDetails from "../components/product/CrochetDetails";
import ProductGallery, { ProductGallerySkeleton } from "../components/product/ProductGallery";
import ProductInfo, { ProductInfoSkeleton } from "../components/product/ProductInfo";
import { box } from "../components/shop/place";
import { CategoryArrivals, CategoryBackground, SimilarItems } from "../components/shop/ShopSections";
import { SHOP_SLOTS } from "../components/shop/slots";
import { CATEGORY_VIEWS, FOOTER_HEIGHT } from "../components/shop/views";
import type { ShopShowcaseItem } from "../types/shop";
import type { ProductSummary } from "../types/products";
import "../pages/Home.css";
import "./Shop.css";
import "./ProductDetails.css";

/*
 * The "Product Details" Figma frame is the category frame with the filters and
 * product grid replaced by the product, and everything below pushed down 463px
 * (420px in the design, plus 43px so the Crochet Details box has equal space
 * above its title and below its last row of tiles).
 */
const PUSHED_DOWN = 463;
const DEFAULT_CATEGORY = 1;

function readProductId(value: string | undefined) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Shop cards use the cropped photo made for the Shop when there is one. */
function shopPhotos(catalog: ShopCatalog | null) {
  const photos = new Map<number, string>();
  for (const view of Object.values(catalog ?? {})) {
    for (const item of Object.values(view).flat()) {
      if (item.image && !photos.has(item.product.id)) photos.set(item.product.id, item.image);
    }
  }
  return photos;
}

function similarItems(products: ProductSummary[], photos: Map<number, string>): ShopShowcaseItem[] {
  return products.map((product, index) => ({
    section: "similar",
    position: index + 1,
    image: photos.get(product.id) ?? null,
    product,
  }));
}

export default function ProductDetails() {
  const { productID } = useParams();
  const id = readProductId(productID);
  const { Product, Similar, Loading, NotFound, Error } = useProductDetails(id);

  const categoryId = Product?.category_id != null && Product.category_id in CATEGORY_VIEWS ? Product.category_id : DEFAULT_CATEGORY;
  const view = CATEGORY_VIEWS[categoryId];
  const slots = SHOP_SLOTS[shopViewKey(categoryId)];
  const { ShopItems, Catalog, Loading: ShopLoading } = useShopData(categoryId);
  const similar = useMemo(() => similarItems(Similar, shopPhotos(Catalog)), [Similar, Catalog]);

  useDocumentTitle(Product?.name ?? "Product Details");

  // Opening another product (e.g. from "Similar Items") starts at the top of the page.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  return (
    <div className="shop product-page" aria-busy={Loading}>
      <div className="shop__canvas" style={{ height: u(view.frameHeight + PUSHED_DOWN - FOOTER_HEIGHT) }}>
        <div className="shop-band" style={box(-1, 47, 0, 1779, 1161 + PUSHED_DOWN)} aria-hidden="true" />

        <div className="product-page__lower" style={box(0, PUSHED_DOWN)}>
          <CategoryBackground view={view} />
          {(Loading || similar.length > 0) && (
            <div className="product-similar">
              <SimilarItems slots={slots.similar} items={similar} loading={Loading} />
            </div>
          )}
          <CategoryArrivals view={view} slots={slots.arrivals} items={ShopItems.arrivals} loading={ShopLoading} />
        </div>

        <nav className="product-crumbs" style={box(222, 146)} aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/shop">Shop</Link>
            </li>
            {Product?.category && (
              <li>
                <Link to={`/shop?category=${Product.category.id}`}>{Product.category.name}</Link>
              </li>
            )}
            {Product && <li aria-current="page">{Product.name}</li>}
          </ol>
        </nav>

        {Product ? (
          <div key={Product.id} className="product-page__top">
            <ProductGallery productId={Product.id} name={Product.name} images={Product.images} />
            <ProductInfo product={Product} />
            <CrochetDetails product={Product} />
          </div>
        ) : Loading ? (
          <>
            <ProductGallerySkeleton />
            <ProductInfoSkeleton />
          </>
        ) : (
          <div className="product-missing" style={{ ...box(222, 260, 0, 1284, 500), borderRadius: u(80) }} role={Error ? "alert" : undefined}>
            <h1>{NotFound ? "We couldn't find this product" : "Something went wrong"}</h1>
            <p>{NotFound ? "It may have sold out or moved. Have a look at the rest of the shop." : Error}</p>
            <Link to="/shop">Back to the shop</Link>
          </div>
        )}
      </div>
    </div>
  );
}
