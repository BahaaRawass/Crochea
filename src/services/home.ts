import type { Data } from "../types/generic";
import type {
  FeaturedProduct,
  HomeCategoryTile,
  HomeSection,
  Review,
} from "../types/home";
import { supabaseClient } from "../utils/supabase";

export async function fetchFeaturedProducts(section: HomeSection) {
  const data = (await supabaseClient
    .from("FeaturedProducts")
    .select("position, product:Products(id, name, price, images)")
    .eq("section", section)
    .order("position")) as Data<FeaturedProduct[]>;

  return data;
}

export async function fetchHomeCategoryTiles() {
  const data = (await supabaseClient
    .from("HomeCategoryTiles")
    .select("*")
    .order("position")) as Data<HomeCategoryTile[]>;

  return data;
}

export async function fetchFeaturedReviews() {
  const data = (await supabaseClient
    .from("Reviews")
    .select("*")
    .eq("is_featured", true)
    .order("id")) as Data<Review[]>;

  return data;
}
