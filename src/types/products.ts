import type { Tables } from "./generic";

type ProductsTable = Tables["Products"];

export type Product = ProductsTable["Row"];

/** One colour of yarn used in a product. */
export type ProductColor = { name: string; hex: string };

/** A product with its category, as shown on the Product Details page. */
export type ProductDetails = Omit<Product, "colors"> & {
  colors: ProductColor[];
  category: { id: number; name: string | null } | null;
};

/** The few fields a product card needs. */
export type ProductSummary = Pick<Product, "id" | "name" | "price" | "images">;
