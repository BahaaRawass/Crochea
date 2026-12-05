import { useEffect, useState } from "react";
import { fetchShopShowcase } from "../services/shop";
import type { ShopItems } from "../types/shop";

/** Products of every Shop view, keyed by category id ("all" for the All view). */
export type ShopCatalog = Record<string, ShopItems>;

export const shopViewKey = (categoryId: number | null) =>
  categoryId === null ? "all" : String(categoryId);

const emptyShopItems: ShopItems = { featured: [], grid: [], similar: [], arrivals: [] };

// Kept for the whole visit, so coming back to the Shop shows products at once.
let cachedCatalog: ShopCatalog | null = null;
let pendingCatalog: ReturnType<typeof requestCatalog> | null = null;

/** One request at a time; a failed load can be retried on the next visit. */
function loadCatalog() {
  pendingCatalog ??= requestCatalog().finally(() => {
    pendingCatalog = null;
  });
  return pendingCatalog;
}

async function requestCatalog() {
  const { data, error } = await fetchShopShowcase();
  if (error) return { catalog: null, error };

  const catalog: ShopCatalog = {};
  for (const { category_id, ...item } of data) {
    const key = shopViewKey(category_id);
    catalog[key] ??= { featured: [], grid: [], similar: [], arrivals: [] };
    catalog[key][item.section].push(item);
  }
  cachedCatalog = catalog;
  return { catalog, error: null };
}

/**
 * Products for the Shop view of `categoryId` (`null` = "All").
 * All views are loaded together once; changing the filter is instant and
 * never shows the previous category's products.
 */
export function useShopData(categoryId: number | null) {
  const [Catalog, setCatalog] = useState<ShopCatalog | null>(cachedCatalog);
  const [Error, setError] = useState<string>("");

  useEffect(() => {
    if (Catalog) return;
    let ignore = false;

    loadCatalog().then(({ catalog, error }) => {
      if (ignore) return;
      if (error) {
        console.error("Error fetching shop products:\n", error);
        setError("An Error has occurred while fetching the shop");
        return;
      }
      setCatalog(catalog);
    });

    return () => {
      ignore = true;
    };
  }, [Catalog]);

  return {
    ShopItems: Catalog?.[shopViewKey(categoryId)] ?? emptyShopItems,
    Catalog,
    Loading: Catalog === null && !Error,
    Error,
  };
}
