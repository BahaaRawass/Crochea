import type { Tables } from "./generic";
import type { Product } from "./products";

export type HomeSection = "best_seller" | "new_items" | "bags_arrivals";

export type FeaturedProduct = {
  position: number;
  product: Pick<Product, "id" | "name" | "price" | "images">;
};

export type HomeCategoryTile = Tables["HomeCategoryTiles"]["Row"];

export type Review = Tables["Reviews"]["Row"];
