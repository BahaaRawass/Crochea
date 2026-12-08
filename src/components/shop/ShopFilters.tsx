import { useLayoutEffect, useRef, type Ref } from "react";
import { Link } from "react-router-dom";
import type { Category } from "../../types/categories";
import { u } from "../home/layout";
import { box } from "./place";

type ShopFiltersProps = {
  categories: Category[];
  activeId: number | null;
  x: number;
  y: number;
  /** Called when a pill is hovered or focused, to get that view ready early. */
  onPreview?: (categoryId: number | null) => void;
  ref?: Ref<HTMLElement>;
};

/** Order of the pills in the design; categories missing from it follow by id. */
const DESIGN_ORDER = ["Bags", "Flowers", "Accessories", "Home Decor", "Clothes", "Plushies"];

function designRank(category: Category) {
  const index = DESIGN_ORDER.indexOf(category.name ?? "");
  return index === -1 ? DESIGN_ORDER.length + category.id : index;
}

/** The row of category pills ("All", "Bags", …). Each pill hugs its name so the whole row fits; it only scrolls on narrow screens. */
export default function ShopFilters({ categories, activeId, x, y, onPreview, ref }: ShopFiltersProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const pills = [
    { id: null, label: "All" },
    ...[...categories]
      .sort((a, b) => designRank(a) - designRank(b))
      .map((category) => ({ id: category.id, label: category.name ?? "" })),
  ];

  // Keep the selected pill visible when the row is wider than the page (e.g. "Best seller").
  useLayoutEffect(() => {
    const row = listRef.current?.parentElement;
    const pill = listRef.current?.querySelector<HTMLElement>("[aria-current=page]");
    if (!row || !pill) return;
    const left = pill.offsetLeft;
    const right = left + pill.offsetWidth;
    if (left < row.scrollLeft || right > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = right - row.clientWidth;
    }
  }, [activeId, categories.length]);

  return (
    <nav ref={ref} className="shop-filters" style={box(x, y, 0, 1277, 60)} aria-label="Filter products by category">
      <ul ref={listRef} className="shop-filters__list" style={{ gap: u(14) }}>
        {pills.map((pill) => {
          const active = pill.id === activeId;
          return (
            <li key={pill.label}>
              <Link
                to={pill.id === null ? "/shop" : `/shop?category=${pill.id}`}
                className={`shop-filters__pill${active ? " shop-filters__pill--active" : ""}`}
                style={{ height: u(48), paddingInline: u(26), fontSize: u(22) }}
                aria-current={active ? "page" : undefined}
                preventScrollReset
                onMouseEnter={() => onPreview?.(pill.id)}
                onFocus={() => onPreview?.(pill.id)}
                onTouchStart={() => onPreview?.(pill.id)}
              >
                {pill.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
