import { Outlet } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { useShoppingBagState } from "../hooks/useShoppingBag";

export default function MainLayout() {
  const bag = useShoppingBagState();
  return (
    <>
      <Header />

      <main className="min-h-screen flex flex-col">
        <Outlet context={bag} />
      </main>

      <Footer />
    </>
  );
}
