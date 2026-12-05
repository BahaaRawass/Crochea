import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { products } from "../data/cartProducts";

type Line = { id: number; quantity: number; selected: boolean };
type Bag = { lines: Line[]; wishlist: number[] };

const storageKey = "crochea.shopping-bag.v1";
const initialBag: Bag = {
  lines: [5, 6, 7].map((id) => ({ id, quantity: 1, selected: true })),
  wishlist: [1, 2, 3, 4],
};
const knownId = (id: unknown) => products.some((product) => product.id === id);

function readBag(): Bag {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (
      Array.isArray(saved?.wishlist) &&
      saved.wishlist.every(knownId) &&
      Array.isArray(saved.lines) &&
      saved.lines.every(
        (line: Line) =>
          knownId(line?.id) &&
          typeof line.selected === "boolean" &&
          Number.isSafeInteger(line.quantity) &&
          line.quantity > 0,
      )
    ) {
      return saved;
    }
  } catch {
    /* Storage may be unavailable. */
  }
  return initialBag;
}

export function useShoppingBagState() {
  const [bag, setBag] = useState(readBag);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(bag));
    } catch {
      /* Keep the bag available in memory. */
    }
  }, [bag]);

  function toggleCart(id: number) {
    setBag((b) => ({
      ...b,
      lines: b.lines.some((line) => line.id === id)
        ? b.lines.filter((line) => line.id !== id)
        : [...b.lines, { id, quantity: 1, selected: true }],
    }));
  }
  function toggleWishlist(id: number) {
    setBag((b) => ({
      ...b,
      wishlist: b.wishlist.includes(id)
        ? b.wishlist.filter((item) => item !== id)
        : [...b.wishlist, id],
    }));
  }
  function updateLine(id: number, change: (line: Line) => Line) {
    setBag((b) => ({
      ...b,
      lines: b.lines.map((line) => (line.id === id ? change(line) : line)),
    }));
  }
  return { ...bag, toggleCart, toggleWishlist, updateLine };
}

export function useShoppingBag() {
  return useOutletContext<ReturnType<typeof useShoppingBagState>>();
}
