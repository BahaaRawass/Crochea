import type { Data } from "../types/generic";
import type { Product, ProductDetails, ProductSummary } from "../types/products";
import { supabaseClient } from "../utils/supabase";

export async function fetchProducts() {
  const data = (await supabaseClient.from("Products").select("*")) as Data<
    Product[]
  >;

  return data;
}

/** One product with every crochet detail and its category (`null` when it does not exist). */
export async function fetchProductDetails(id: number) {
  const data = (await supabaseClient
    .from("Products")
    .select("*, category:Categories(id, name)")
    .eq("id", id)
    .maybeSingle()) as Data<ProductDetails | null>;

  return data;
}

/** Other products of the same category, for "Similar Items". */
export async function fetchSimilarProducts(categoryId: number, productId: number, limit = 4) {
  const data = (await supabaseClient
    .from("Products")
    .select("id, name, price, images")
    .eq("category_id", categoryId)
    .neq("id", productId)
    .not("price", "is", null)
    .order("id")
    .limit(limit)) as Data<ProductSummary[]>;

  return data;
}

/** The first product that has a 3D model, for `/ar` without a product. */
export async function fetchFirstArProductId() {
  const data = (await supabaseClient
    .from("Products")
    .select("id")
    .not("model_url", "is", null)
    .order("id")
    .limit(1)
    .maybeSingle()) as Data<{ id: number } | null>;

  return data;
}
