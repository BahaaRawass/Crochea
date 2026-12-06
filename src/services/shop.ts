import type { Data } from "../types/generic";
import type { ShopShowcaseItem } from "../types/shop";
import { supabaseClient } from "../utils/supabase";

export type ShopShowcaseRow = ShopShowcaseItem & { category_id: number | null };

/**
 * Every product slot of every Shop view in one request (about 120 small rows),
 * so switching between filters needs no further loading.
 */
export async function fetchShopShowcase() {
  const data = (await supabaseClient
    .from("ShopShowcase")
    .select("category_id, section, position, image, product:Products(id, name, price, images)")
    .order("section")
    .order("position")) as Data<ShopShowcaseRow[]>;

  return data;
}
