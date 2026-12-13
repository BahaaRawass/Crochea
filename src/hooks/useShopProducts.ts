import { useEffect, useState } from "react";
import { fetchShopProducts, type ShopProduct } from "../services/shop";

// Kept for the whole visit, like the Shop catalog.
let cachedProducts: ShopProduct[] | null = null;
let pendingProducts: Promise<ShopProduct[] | null> | null = null;

function loadProducts() {
  pendingProducts ??= fetchShopProducts()
    .then(({ data, error }) => {
      if (error) {
        console.error("Error fetching shop products:\n", error);
        return null;
      }
      cachedProducts = data;
      return data;
    })
    .finally(() => {
      pendingProducts = null;
    });
  return pendingProducts;
}

/** Every product, used by "Load more" on the Shop page (empty until loaded). */
export function useShopProducts() {
  const [Products, setProducts] = useState<ShopProduct[] | null>(cachedProducts);

  useEffect(() => {
    if (Products) return;
    let ignore = false;
    loadProducts().then((products) => {
      if (!ignore && products) setProducts(products);
    });
    return () => {
      ignore = true;
    };
  }, [Products]);

  return Products ?? [];
}
