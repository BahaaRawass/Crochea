import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { useScrollReveal } from "../hooks/useScrollReveal";
import "../styles/motion.css";

export default function MainLayout() {
  const { pathname } = useLocation();
  useScrollReveal();

import { useShoppingBagState } from "../hooks/useShoppingBag";

export default function MainLayout() {
  const bag = useShoppingBagState();
  return (
    <>
      <Header />

      <main className="min-h-screen flex flex-col">
        {/* A new page gently floats in (filters on the same page do not replay it). */}
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
        <Outlet context={bag} />
      </main>

      <Footer />
      {/* New pages open at the top; Back returns to where you were. */}
      <ScrollRestoration />
    </>
  );
}
