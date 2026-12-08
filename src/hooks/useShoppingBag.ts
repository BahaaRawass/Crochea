import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import {
  type BagProduct,
  type CartLine,
  type CustomPiece,
  deleteCartLines,
  deleteWishlistProduct,
  fetchCart,
  fetchWishlist,
  insertCartProducts,
  insertCustomPiece,
  insertWishlistProduct,
  updateCartLine,
} from "../services/bag";
import { supabaseClient } from "../utils/supabase";

export type { BagProduct, CartLine, CustomPiece };

/** A short message shown at the bottom of the screen ("Added to cart"). */
export type BagNotice = { id: number; text: string; error?: boolean; link?: { to: string; label: string } };

const SAVE_ERROR = "That didn't save. Check your connection and try again.";

/**
 * The signed-in person's cart and wishlist, kept in Supabase.
 * Lives in MainLayout so every page shares the same bag (read it with useShoppingBag()).
 * Adding anything needs an account: signed-out visitors are sent to Log in and come back after.
 */
export function useShoppingBagState() {
  const navigate = useNavigate();
  const location = useLocation();

  /** undefined while checking, null when signed out. */
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  // The bag as loaded for one account (owner); another account sees an empty, loading bag.
  const [data, setData] = useState<{ owner: string | null; lines: CartLine[]; wishlist: BagProduct[] }>({
    owner: null,
    lines: [],
    wishlist: [],
  });
  const loading = userId === undefined || (userId !== null && data.owner !== userId);
  const lines = data.owner === userId ? data.lines : [];
  const wishlistProducts = data.owner === userId ? data.wishlist : [];
  const setLines = (change: (current: CartLine[]) => CartLine[]) =>
    setData((current) => ({ ...current, lines: change(current.lines) }));
  const setWishlistProducts = (change: BagProduct[] | ((current: BagProduct[]) => BagProduct[])) =>
    setData((current) => ({
      ...current,
      wishlist: typeof change === "function" ? change(current.wishlist) : change,
    }));
  const [notice, setNotice] = useState<BagNotice | null>(null);
  const noticeId = useRef(0);

  const notify = useCallback((text: string, extra: Omit<BagNotice, "id" | "text"> = {}) => {
    noticeId.current += 1;
    setNotice({ id: noticeId.current, text, ...extra });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), notice.error ? 5000 : 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Who is signed in (and follow log in / log out).
  useEffect(() => {
    let active = true;
    supabaseClient.auth.getSession().then(({ data }) => {
      if (active) setUserId(data.session?.user.id ?? null);
    });
    const { data } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const reload = useCallback(async () => {
    if (!userId) return;
    const [cart, wishlist] = await Promise.all([fetchCart(), fetchWishlist()]);
    if (cart.error || wishlist.error) {
      console.error("Error loading the cart or wishlist:\n", cart.error ?? wishlist.error);
      notify("We couldn't load your cart and wishlist. Refresh the page to try again.", { error: true });
    }
    setData({ owner: userId, lines: cart.lines, wishlist: wishlist.items });
  }, [userId, notify]);

  // Load the signed-in person's bag (signed out = empty bag).
  useEffect(() => {
    if (!userId) return;
    let active = true;
    Promise.all([fetchCart(), fetchWishlist()]).then(([cart, wishlist]) => {
      if (!active) return;
      if (cart.error || wishlist.error) {
        console.error("Error loading the cart or wishlist:\n", cart.error ?? wishlist.error);
        notify("We couldn't load your cart and wishlist. Refresh the page to try again.", { error: true });
      }
      setData({ owner: userId, lines: cart.lines, wishlist: wishlist.items });
    });
    return () => {
      active = false;
    };
  }, [userId, notify]);

  /** True when signed in; otherwise opens Log in and comes back here afterwards. */
  const requireLogin = useCallback(
    (reason: string) => {
      if (userId) return true;
      navigate("/login", { state: { from: location.pathname + location.search, reason } });
      return false;
    },
    [userId, navigate, location.pathname, location.search],
  );

  /** Runs a save; if it fails, shows a message and reloads the real bag. */
  const save = useCallback(
    async (request: Promise<{ error: unknown }>) => {
      const { error } = await request;
      if (!error) return true;
      console.error("Error saving the bag:\n", error);
      notify(SAVE_ERROR, { error: true });
      await reload();
      return false;
    },
    [notify, reload],
  );

  const wishlist = wishlistProducts.map((product) => product.id);
  const inWishlist = (productId: number) => wishlist.includes(productId);
  const inCart = (productId: number) => lines.some((line) => line.productId === productId);

  async function addToCart(productId: number, quantity = 1, name?: string) {
    if (!requireLogin("Log in to add things to your cart.")) return false;
    const existing = lines.find((line) => line.productId === productId);
    if (existing) {
      const next = Math.min(99, existing.quantity + quantity);
      setLines((current) => current.map((line) => (line.id === existing.id ? { ...line, quantity: next } : line)));
      const ok = await save(updateCartLine(existing.id, { quantity: next }));
      if (ok) notify(`${name ?? "It"} is in your cart (×${next})`, { link: { to: "/cart", label: "View cart" } });
      return ok;
    }
    const { lines: added, error } = await insertCartProducts([{ productId, quantity }]);
    if (error || !added.length) return save(Promise.resolve({ error: error ?? "not added" }));
    setLines((current) => [...current, ...added]);
    notify(`${name ?? added[0].product?.name ?? "It"} added to your cart`, { link: { to: "/cart", label: "View cart" } });
    return true;
  }

  async function addCustomToCart(custom: CustomPiece) {
    if (!requireLogin("Log in to add your crochet to the cart.")) return false;
    const { line, error } = await insertCustomPiece(custom);
    if (error || !line) return save(Promise.resolve({ error: error ?? "not added" }));
    setLines((current) => [...current, line]);
    return true;
  }

  async function removeLine(lineId: number) {
    setLines((current) => current.filter((line) => line.id !== lineId));
    return save(deleteCartLines([lineId]));
  }

  /** Cart "+" buttons on product cards: add it, or take it out if it's already there. */
  async function toggleCart(productId: number, name?: string) {
    const existing = lines.find((line) => line.productId === productId);
    if (existing && userId) {
      const ok = await removeLine(existing.id);
      if (ok) notify(`${name ?? existing.product?.name ?? "It"} removed from your cart`);
      return ok;
    }
    return addToCart(productId, 1, name);
  }

  async function updateLine(lineId: number, change: { quantity?: number; selected?: boolean }) {
    setLines((current) => current.map((line) => (line.id === lineId ? { ...line, ...change } : line)));
    return save(updateCartLine(lineId, change));
  }

  async function clearCart() {
    if (!lines.length) return true;
    const ids = lines.map((line) => line.id);
    setLines(() => []);
    const ok = await save(deleteCartLines(ids));
    if (ok) notify("Your cart is empty now");
    return ok;
  }

  async function toggleWishlist(productId: number, name?: string) {
    if (!requireLogin("Log in to save things to your wishlist.")) return false;
    const saved = wishlist.includes(productId);
    if (saved) {
      const removed = wishlistProducts.find((product) => product.id === productId);
      setWishlistProducts((current) => current.filter((product) => product.id !== productId));
      const ok = await save(deleteWishlistProduct(productId));
      if (ok) notify(`${name ?? removed?.name ?? "It"} removed from your wishlist`);
      return ok;
    }
    // Show the heart filled at once; the product details arrive with the reload.
    setWishlistProducts((current) => [
      ...current,
      { id: productId, name: name ?? "", price: null, image: null, description: null, colors: [] },
    ]);
    const ok = await save(insertWishlistProduct(productId));
    if (ok) {
      notify(`${name ?? "It"} saved to your wishlist`, { link: { to: "/wishlist", label: "View wishlist" } });
      const { items } = await fetchWishlist();
      setWishlistProducts(items);
    }
    return ok;
  }

  /** Wishlist "Add all to cart": everything saved that isn't in the cart yet (and has a price). */
  async function addAllToCart() {
    if (!requireLogin("Log in to add things to your cart.")) return false;
    const missing = wishlistProducts.filter((product) => product.price !== null && !inCart(product.id));
    if (!missing.length) {
      notify("Everything here is already in your cart", { link: { to: "/cart", label: "View cart" } });
      return true;
    }
    const { lines: added, error } = await insertCartProducts(missing.map((product) => ({ productId: product.id, quantity: 1 })));
    if (error) return save(Promise.resolve({ error }));
    setLines((current) => [...current, ...added]);
    notify(`${added.length} ${added.length === 1 ? "item" : "items"} added to your cart`, { link: { to: "/cart", label: "View cart" } });
    return true;
  }

  return {
    ready: userId !== undefined && !loading,
    signedIn: Boolean(userId),
    userId: userId ?? null,
    lines,
    wishlist,
    wishlistProducts,
    notice,
    dismissNotice: () => setNotice(null),
    notify,
    requireLogin,
    inCart,
    inWishlist,
    addToCart,
    addCustomToCart,
    toggleCart,
    removeLine,
    updateLine,
    clearCart,
    toggleWishlist,
    addAllToCart,
  };
}

export type ShoppingBag = ReturnType<typeof useShoppingBagState>;

export function useShoppingBag() {
  return useOutletContext<ShoppingBag>();
}
