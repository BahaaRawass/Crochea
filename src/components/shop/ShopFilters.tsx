import { Link } from "react-router-dom";
import type { Category } from "../../types/categories";
import { u } from "../home/layout";
import { box } from "./place";

type ShopFiltersProps = {
  categories: Category[];
  activeId: number | null;
  x: number;
  y: number;
};

/** Order of the pills in the design; categories missing from it follow by id. */
const DESIGN_ORDER = ["Bags", "Flowers", "Accessories", "Home Decor", "Clothes", "Plushies"];

function designRank(category: Category) {
  const index = DESIGN_ORDER.indexOf(category.name ?? "");
  return index === -1 ? DESIGN_ORDER.length + category.id : index;
}

/** The row of category pills ("All", "Bags", …). It scrolls sideways like the design's clipped row. */
export default function ShopFilters({ categories, activeId, x, y }: ShopFiltersProps) {
  const pills = [
    { id: null, label: "All", width: 107 },
    ...[...categories]
      .sort((a, b) => designRank(a) - designRank(b))
      .map((category) => ({ id: category.id, label: category.name ?? "", width: 232 })),
  ];

  return (
    <nav className="shop-filters" style={box(x, y, 0, 1277, 60)} aria-label="Filter products by category">
      <ul className="shop-filters__list" style={{ gap: u(20) }}>
        {pills.map((pill) => {
          const active = pill.id === activeId;
          return (
            <li key={pill.label}>
              <Link
                to={pill.id === null ? "/shop" : `/shop?category=${pill.id}`}
                className={`shop-filters__pill${active ? " shop-filters__pill--active" : ""}`}
                style={{ width: u(pill.width), height: u(59.94), fontSize: u(28) }}
                aria-current={active ? "page" : undefined}
                preventScrollReset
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
