import type { Data } from "../types/generic";
import type { Product } from "../types/products";
import { supabaseClient } from "../utils/supabase";

export async function fetchProducts() {
  const data = (await supabaseClient.from("Products").select("*")) as Data<
    Product[]
  >;

  return data;
}
