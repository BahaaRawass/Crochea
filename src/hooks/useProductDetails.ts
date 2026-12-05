import { useEffect, useState } from "react";
import { fetchProductDetails, fetchSimilarProducts } from "../services/products";
import type { ProductDetails, ProductSummary } from "../types/products";

type ProductPage = { product: ProductDetails | null; similar: ProductSummary[] };

// Pages already seen during this visit open instantly when you come back.
const cache = new Map<number, ProductPage>();
const pending = new Map<number, ReturnType<typeof requestProductPage>>();

/** One request per product at a time. */
function loadProductPage(id: number) {
  let request = pending.get(id);
  if (!request) {
    request = requestProductPage(id).finally(() => pending.delete(id));
    pending.set(id, request);
  }
  return request;
}

async function requestProductPage(id: number): Promise<{ page: ProductPage | null; error: unknown }> {
  const { data: product, error } = await fetchProductDetails(id);
  if (error) return { page: null, error };

  let similar: ProductSummary[] = [];
  if (product?.category_id != null) {
    const result = await fetchSimilarProducts(product.category_id, product.id);
    if (result.error) console.error("Error fetching similar products:\n", result.error);
    similar = result.data ?? [];
  }

  const page = { product, similar };
  cache.set(id, page);
  return { page, error: null };
}

/** The product shown on `/product/:productID`, with a few similar products. */
export function useProductDetails(id: number | null) {
  const [state, setState] = useState<{ id: number | null; page: ProductPage | null; error: string }>(() => ({
    id,
    page: id === null ? null : (cache.get(id) ?? null),
    error: "",
  }));

  // A new id: show its cached page at once, or nothing (loading) until it arrives.
  if (state.id !== id) {
    setState({ id, page: id === null ? null : (cache.get(id) ?? null), error: "" });
  }

  useEffect(() => {
    if (id === null || cache.has(id)) return;
    let ignore = false;

    loadProductPage(id).then(({ page, error }) => {
      if (ignore) return;
      if (error) {
        console.error("Error fetching product:\n", error);
        setState({ id, page: null, error: "An Error has occurred while fetching this product" });
        return;
      }
      setState({ id, page, error: "" });
    });

    return () => {
      ignore = true;
    };
  }, [id]);

  const current = state.id === id ? state : { page: null, error: "" };
  return {
    Product: current.page?.product ?? null,
    Similar: current.page?.similar ?? [],
    Loading: id !== null && !current.page && !current.error,
    NotFound: id === null || (current.page !== null && current.page.product === null),
    Error: current.error,
  };
}
