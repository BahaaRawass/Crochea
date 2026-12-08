import type { ProductColor } from "../types/products";
import { supabaseClient } from "../utils/supabase";

/*
 * The signed-in person's cart and wishlist, saved in Supabase
 * (tables CartItems and WishlistItems; each person only sees their own rows).
 */

/** What the cart and wishlist need to know about a shop product. */
export type BagProduct = {
  id: number;
  name: string;
  price: number | null;
  image: string | null;
  description: string | null;
  colors: ProductColor[];
};

/** A piece made on "Build Your Own Crochet" (stored with the cart line). */
export type CustomPiece = {
  piece: string;
  color: string;
  size: string;
  yarn: string;
  elements: string[];
  notes: string;
  price: number;
  image: string;
};

export type CartLine = {
  id: number;
  productId: number | null;
  custom: CustomPiece | null;
  quantity: number;
  selected: boolean;
  product: BagProduct | null;
};

const PRODUCT_FIELDS = "id, name, price, images, description, colors";

type ProductRow = {
  id: number;
  name: string;
  price: number | null;
  images: string[] | null;
  description: string | null;
  colors: unknown;
};

function toBagProduct(row: ProductRow | null): BagProduct | null {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    image: row.images?.[0] ?? null,
    description: row.description,
    colors: Array.isArray(row.colors) ? (row.colors as ProductColor[]) : [],
  };
}

type CartRow = {
  id: number;
  product_id: number | null;
  custom: unknown;
  quantity: number;
  selected: boolean;
  product: ProductRow | null;
};

function toCartLine(row: CartRow): CartLine {
  return {
    id: row.id,
    productId: row.product_id,
    custom: (row.custom as CustomPiece | null) ?? null,
    quantity: row.quantity,
    selected: row.selected,
    product: toBagProduct(row.product),
  };
}

const CART_FIELDS = `id, product_id, custom, quantity, selected, product:Products(${PRODUCT_FIELDS})`;

export async function fetchCart() {
  const { data, error } = await supabaseClient
    .from("CartItems")
    .select(CART_FIELDS)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  return { lines: ((data ?? []) as unknown as CartRow[]).map(toCartLine), error };
}

export async function fetchWishlist() {
  const { data, error } = await supabaseClient
    .from("WishlistItems")
    .select(`product_id, product:Products(${PRODUCT_FIELDS})`)
    .order("created_at", { ascending: true });
  const rows = (data ?? []) as unknown as { product_id: number; product: ProductRow | null }[];
  return {
    items: rows.flatMap((row) => {
      const product = toBagProduct(row.product);
      return product ? [product] : [];
    }),
    error,
  };
}

/** Adds products to the cart; ones already there keep their line. Returns the new lines. */
export async function insertCartProducts(items: { productId: number; quantity: number }[]) {
  const { data, error } = await supabaseClient
    .from("CartItems")
    .upsert(
      items.map(({ productId, quantity }) => ({ product_id: productId, quantity })),
      { onConflict: "user_id,product_id", ignoreDuplicates: true },
    )
    .select(CART_FIELDS);
  return { lines: ((data ?? []) as unknown as CartRow[]).map(toCartLine), error };
}

export async function insertCustomPiece(custom: CustomPiece) {
  const { data, error } = await supabaseClient
    .from("CartItems")
    .insert({ custom })
    .select(CART_FIELDS)
    .single();
  return { line: data ? toCartLine(data as unknown as CartRow) : null, error };
}

export async function updateCartLine(id: number, change: { quantity?: number; selected?: boolean }) {
  const { error } = await supabaseClient.from("CartItems").update(change).eq("id", id);
  return { error };
}

export async function deleteCartLines(ids: number[]) {
  const { error } = await supabaseClient.from("CartItems").delete().in("id", ids);
  return { error };
}

export async function insertWishlistProduct(productId: number) {
  const { error } = await supabaseClient
    .from("WishlistItems")
    .upsert({ product_id: productId }, { onConflict: "user_id,product_id", ignoreDuplicates: true });
  return { error };
}

export async function deleteWishlistProduct(productId: number) {
  const { error } = await supabaseClient.from("WishlistItems").delete().eq("product_id", productId);
  return { error };
}
