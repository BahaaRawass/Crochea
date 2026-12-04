import type { Tables } from "./generic";
import type { Product } from "./products";

export type ShopSection = "featured" | "grid" | "similar" | "arrivals";

export type ShopShowcaseRow = Tables["ShopShowcase"]["Row"];

export type ShopShowcaseItem = {
  section: ShopSection;
  position: number;
  image: string | null;
  product: Pick<Product, "id" | "name" | "price" | "images">;
};

export type ShopItems = Record<ShopSection, ShopShowcaseItem[]>;
