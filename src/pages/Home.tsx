import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useHomeData } from "../hooks/useHomeData";
import HomeHero from "../components/home/HomeHero";
import {
  BagsArrivals,
  BestSellers,
  NewItems,
  ShopByCategory,
} from "../components/home/ProductSections";
import {
  StudioFeatures,
  Reviews,
  StripedBackdrop,
} from "../components/home/HomeFeatures";
import "./Home.css";

export default function Home() {
  useDocumentTitle("Home");
  const { HomeData, Loading, Error } = useHomeData();

  return (
    <div className="home" aria-busy={Loading}>
      <div className="home__canvas">
        <StripedBackdrop />
        <HomeHero />
        <BestSellers items={HomeData.bestSellers} />
        <NewItems items={HomeData.newItems} />
        <ShopByCategory tiles={HomeData.categoryTiles} />
        <StudioFeatures />
        <BagsArrivals items={HomeData.bagsArrivals} />
        <Reviews reviews={HomeData.reviews} />
      </div>
      {Error && (
        <p className="home__error" role="alert">
          {Error}
        </p>
      )}
    </div>
  );
}
