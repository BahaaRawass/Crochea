import { useEffect, useState } from "react";
import type {
  FeaturedProduct,
  HomeCategoryTile,
  Review,
} from "../types/home";
import {
  fetchFeaturedProducts,
  fetchFeaturedReviews,
  fetchHomeCategoryTiles,
} from "../services/home";

export type HomeData = {
  bestSellers: FeaturedProduct[];
  newItems: FeaturedProduct[];
  bagsArrivals: FeaturedProduct[];
  categoryTiles: HomeCategoryTile[];
  reviews: Review[];
};

const emptyHomeData: HomeData = {
  bestSellers: [],
  newItems: [],
  bagsArrivals: [],
  categoryTiles: [],
  reviews: [],
};

export function useHomeData() {
  const [HomeData, setHomeData] = useState<HomeData>(emptyHomeData);
  const [Loading, setLoading] = useState<boolean>(true);
  const [Error, setError] = useState<string>("");

  useEffect(() => {
    async function FetchHomeData() {
      const [bestSellers, newItems, bagsArrivals, categoryTiles, reviews] =
        await Promise.all([
          fetchFeaturedProducts("best_seller"),
          fetchFeaturedProducts("new_items"),
          fetchFeaturedProducts("bags_arrivals"),
          fetchHomeCategoryTiles(),
          fetchFeaturedReviews(),
        ]);

      const failed = [
        bestSellers,
        newItems,
        bagsArrivals,
        categoryTiles,
        reviews,
      ].find((result) => result.error);

      if (failed?.error) {
        console.error("Error fetching home page data:\n", failed.error);
        setError("An Error has occurred while fetching the home page");
        setLoading(false);
        return;
      }

      setHomeData({
        bestSellers: bestSellers.data ?? [],
        newItems: newItems.data ?? [],
        bagsArrivals: bagsArrivals.data ?? [],
        categoryTiles: categoryTiles.data ?? [],
        reviews: reviews.data ?? [],
      });
      setLoading(false);
    }

    FetchHomeData();
  }, []);

  return { HomeData, Loading, Error };
}
