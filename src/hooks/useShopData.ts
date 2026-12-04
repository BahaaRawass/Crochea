import { useEffect, useState } from "react";
import { fetchShopShowcase } from "../services/shop";
import type { ShopItems } from "../types/shop";

const emptyShopItems: ShopItems = {
  featured: [],
  grid: [],
  similar: [],
  arrivals: [],
};

/** Loads the products of one Shop view (`null` = "All"). Reloads when the filter changes. */
export function useShopData(categoryId: number | null) {
  const [ShopItems, setShopItems] = useState<ShopItems>(emptyShopItems);
  const [Loading, setLoading] = useState<boolean>(true);
  const [Error, setError] = useState<string>("");

  useEffect(() => {
    let ignore = false;

    async function FetchShopData() {
      setLoading(true);
      setError("");

      const { data, error } = await fetchShopShowcase(categoryId);
      if (ignore) return;

      if (error) {
        console.error("Error fetching shop products:\n", error);
        setShopItems(emptyShopItems);
        setError("An Error has occurred while fetching the shop");
        setLoading(false);
        return;
      }

      const grouped: ShopItems = { featured: [], grid: [], similar: [], arrivals: [] };
      for (const item of data) grouped[item.section].push(item);

      setShopItems(grouped);
      setLoading(false);
    }

    FetchShopData();

    return () => {
      ignore = true;
    };
  }, [categoryId]);

  return { ShopItems, Loading, Error };
}
