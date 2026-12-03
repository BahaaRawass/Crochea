import { useEffect, useState } from "react";
import type { Product } from "../types/products";
import { fetchProducts } from "../services/products";

export function useProducts() {
  const [Products, setProducts] = useState<Product[]>([]);
  const [Loading, setLoading] = useState<boolean>(false);
  const [Error, setError] = useState<string>("");

  function resetStates() {
    setLoading(false);
    setError("");
  }

  function SetError(error: string) {
    setLoading(false);
    setError(error);
  }

  useEffect(() => {
    async function FetchProducts() {
      resetStates();

      const { data, error } = await fetchProducts();

      if (error) {
        console.error("Error fetching products:\n", error);
        return SetError(`An Error has occurred while fetching products`);
      }

      setProducts(data);
      setLoading(false);
    }

    FetchProducts();
  }, []);

  return { Products, Loading, Error };
}
