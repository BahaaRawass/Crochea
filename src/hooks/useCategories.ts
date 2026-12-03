import { useEffect, useState } from "react";
import type { Category } from "../types/categories";
import { fetchCategories } from "../services/categories";

export function useCategories() {
  const [Categories, setCategories] = useState<Category[]>([]);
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
    async function FetchCategories() {
      resetStates();

      const { data, error } = await fetchCategories();

      if (error) {
        console.error("Error fetching categories:\n", error);
        return SetError(`An Error has occurred while fetching categories`);
      }

      setCategories(data);
      setLoading(false);
    }

    FetchCategories();
  }, []);

  return { Categories, Loading, Error };
}
