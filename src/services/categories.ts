import type { Category } from "../types/categories";
import type { Data } from "../types/generic";
import { supabaseClient } from "../utils/supabase";

export async function fetchCategories() {
  const data = (await supabaseClient.from("Categories").select("*")) as Data<
    Category[]
  >;

  return data;
}
