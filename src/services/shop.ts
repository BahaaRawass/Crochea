import type { Data } from "../types/generic";
import type { ShopShowcaseItem } from "../types/shop";
import { supabaseClient } from "../utils/supabase";

/** Products shown in one Shop view: `null` is the "All" view, otherwise a category id. */
export async function fetchShopShowcase(categoryId: number | null) {
  const query = supabaseClient
    .from("ShopShowcase")
    .select("section, position, image, product:Products(id, name, price, images)")
    .order("section")
    .order("position");

  const data = (await (categoryId === null
    ? query.is("category_id", null)
    : query.eq("category_id", categoryId))) as Data<ShopShowcaseItem[]>;

  return data;
}
