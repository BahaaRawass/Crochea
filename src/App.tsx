import { createBrowserRouter, RouterProvider } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home";
import Customize from "./pages/Customize";
import Shop from "./pages/Shop";
import Contact from "./pages/Contact";
import Whislist from "./pages/Whislist";
import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import About from "./pages/About";
import ARPage from "./pages/ARPage";
import BuildCrochet from "./pages/BuildCrochet";
import AIPage from "./pages/AIPage";
import Library from "./pages/Library";
import AuthPage from "./pages/Auth";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/customize",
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
        element: <Whislist />,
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
        path: "/ar",
        element: <ARPage />,
      },
      {
        path: "/build-crochet",
        element: <BuildCrochet />,
      },
      {
        path: "/ai",
        element: <AIPage />,
      },
      {
        path: "/library",
        element: <Library />,
      },{
        path: "/login",
        element: <AuthPage mode="login" />,
      },{
        path: "/signup",
        element: <AuthPage mode="signup" />,
      }
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
