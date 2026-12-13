import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import RouteError, { NotFound } from "./components/errors/RouteError";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Customize from "./pages/Customize";
import Shop from "./pages/Shop";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import About from "./pages/About";
import BuildCrochet from "./pages/BuildCrochet";
import CreativeDesignStudio from "./pages/CreativeDesignStudio";
import Library from "./pages/Library";
import AuthPage from "./pages/Auth";
import Wishlist from "./pages/Wishlist";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    // Last resort if the header or footer themselves fail.
    errorElement: <RouteError />,
    children: [
      {
        // A page that fails shows a friendly message between the header and footer.
        errorElement: <RouteError />,
        children: [
          {
            index: true,
            element: <Home />,
          },
          {
            path: "/studio",
            element: <Customize />,
          },
          {
            path: "/shop",
            element: <Shop />,
          },
          {
            path: "/contact",
            element: <Contact />,
          },
          {
            path: "/wishlist",
            element: <Wishlist />,
          },
          {
            path: "/cart",
            element: <Cart />,
          },
          {
            path: "/product/:productID",
            element: <ProductDetails />,
          },
          {
            path: "/about",
            element: <About />,
          },
          {
            // Lazy: the AR page and its 3D viewer are only downloaded when someone opens it.
            path: "/ar/:productID?",
            lazy: async () => ({
              Component: (await import("./pages/ARPage")).default,
            }),
            // Shown for the moment the AR page downloads when it is the first page opened.
            HydrateFallback: () => (
              <div
                style={{ minHeight: "100vh", background: "#fec8d5" }}
                aria-busy="true"
              />
            ),
          },
          {
            // Customize one product, opened from its Product Details page: /build-crochet/12
            path: "/build-crochet/:productID?",
            element: <BuildCrochet />,
          },
          {
            path: "/creative-design",
            element: <CreativeDesignStudio />,
          },
          {
            path: "/library",
            element: <Library />,
          },
          {
            path: "/login",
            element: <AuthPage mode="login" />,
          },
          {
            path: "/signup",
            element: <AuthPage mode="signup" />,
          },
          // Old addresses still work.
          { path: "/customize", element: <Navigate to="/studio" replace /> },
          { path: "/ai", element: <Navigate to="/creative-design" replace /> },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
