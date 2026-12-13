import { Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import BagToast from "../components/bag/BagToast";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useShoppingBagState } from "../hooks/useShoppingBag";
import "../styles/motion.css";

export default function MainLayout() {
  const { pathname } = useLocation();
  useScrollReveal();

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");

  const bag = useShoppingBagState();
  return (
    <>
      <Header />

      <main className="crochea-main min-h-screen flex flex-col">
        {/* A new page gently floats in (filters on the same page do not replay it). */}
        <div key={pathname} className="page-enter">
          <Outlet context={bag} />
        </div>
      </main>

      {!isAuthPage && <Footer />}
      {/* "Added to cart" and similar messages, on every page. */}
      <BagToast notice={bag.notice} onClose={bag.dismissNotice} />
      {/* New pages open at the top; Back returns to where you were. */}
      <ScrollRestoration />
    </>
  );
}
