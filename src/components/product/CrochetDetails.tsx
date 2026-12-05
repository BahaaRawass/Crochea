import type { ReactNode } from "react";
import type { ProductDetails } from "../../types/products";
import { u } from "../home/layout";
import { box } from "../shop/place";

/* Small line icons (24×24, drawn with the pink stroke from CSS). */
const ICONS: Record<string, ReactNode> = {
  size: (
    <>
      <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
      <path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2" />
    </>
  ),
  yarn: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M5 7c4 1 9 5 10 13M9 3.5c3 2 7 7 7.5 13M3.5 13c3 0 7 3 8 8" />
    </>
  ),
  weightClass: <path d="m12 2 10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5" />,
  hook: <path d="M5 21 17 7M17 7c1.5-1.5 3.5-1.2 3.8.4.3 1.5-1.2 2.6-2.6 2" />,
  stitches: <path d="M3 8l3 3 3-3 3 3 3-3 3 3 3-3M3 15l3 3 3-3 3 3 3-3 3 3 3-3" />,
  colours: (
    <>
      <circle cx="13.5" cy="6.5" r="1.5" />
      <circle cx="17.5" cy="10.5" r="1.5" />
      <circle cx="8.5" cy="7.5" r="1.5" />
      <circle cx="6.5" cy="12.5" r="1.5" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.7-1.7h2c3 0 5.5-2.5 5.5-5.5C22 6 17.5 2 12 2z" />
    </>
  ),
  weight: (
    <>
      <circle cx="12" cy="5" r="3" />
      <path d="M6.5 8a2 2 0 0 0-1.9 1.5L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.9-2.5L19.4 9.5A2 2 0 0 0 17.5 8Z" />
    </>
  ),
  time: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  care: <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />,
  custom: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />,
};

/** The ten facts of the "Crochet Details" panel, in the design's order. */
function detailRows(product: ProductDetails): [keyof typeof ICONS, string, string | null][] {
  // "Single crochet, moss stitch": first word capitalised, the rest as written in a sentence.
  const sentence = (list: string[]) =>
    list.length ? list.map((item, index) => (index ? item.toLowerCase() : item)).join(", ") : null;

  return [
    ["size", "Size", product.dimensions],
    ["yarn", "Yarn", product.yarn],
    ["weightClass", "Yarn weight", product.yarn_weight],
    ["hook", "Hook size", product.hook_size],
    ["stitches", "Stitches", sentence(product.stitches)],
    ["colours", "Colours", sentence(product.colors.map((colour) => colour.name))],
    ["weight", "Weight", product.weight_grams ? `About ${product.weight_grams} g` : null],
    ["time", "Time to make", product.making_time],
    ["care", "Care", product.care],
    [
      "custom",
      "Customizable",
      product.customizable ? (product.customization ? `Yes, ${product.customization.toLowerCase()}` : "Yes") : "No",
    ],
  ];
}

/* Tiles lean a little, alternating like the cards of the design. */
const TILE_W = 220;
const TILE_H = 176;
const TILE_GAP = 21;
const TILE_LEFT = (1284 - (5 * TILE_W + 4 * TILE_GAP)) / 2;
const TILT = [1.5, -1, 1, -1.5, 1];

/** Pink "Crochet Details" panel: size, yarn, hook, stitches, colours, weight, time, care… */
export default function CrochetDetails({ product }: { product: ProductDetails }) {
  return (
    <section className="product-details" style={{ ...box(222, 1050, 0, 1284, 560), borderRadius: u(80) }} aria-labelledby="product-details-title">
      <h2 id="product-details-title" className="product-details__title">
        Crochet Details
      </h2>
      <p className="product-details__subtitle">Everything about how this piece was made</p>
      <dl>
        {detailRows(product).map(([icon, label, value], index) => {
          const column = index % 5;
          const row = Math.floor(index / 5);
          return (
            <div
              key={label}
              className="product-tile"
              style={{
                ...box(TILE_LEFT + column * (TILE_W + TILE_GAP), 172 + row * (TILE_H + 22), TILT[column] * (row ? -1 : 1), TILE_W, TILE_H),
                borderRadius: u(29.3),
              }}
            >
              <span className="product-tile__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">{ICONS[icon]}</svg>
              </span>
              <dt>{label}</dt>
              <dd>{value ?? "—"}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
