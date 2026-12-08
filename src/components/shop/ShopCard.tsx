import type { SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { useShoppingBag } from "../../hooks/useShoppingBag";
import type { ShopShowcaseItem } from "../../types/shop";
import { HeartButton } from "../home/HomeParts";
import { formatPrice, u } from "../home/layout";
import { box } from "./place";
import type { CardSlot } from "./types";

/** Photos fade in once downloaded; until then the box shows a soft shimmer. */
function markLoaded(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.dataset.loaded = "true";
}

function markIfLoaded(img: HTMLImageElement | null) {
  if (img?.complete && img.naturalWidth > 0) img.dataset.loaded = "true";
}

type ShopCardProps = {
  slot: CardSlot;
  item: ShopShowcaseItem;
};

/** A product card, drawn exactly where the design puts it. */
export default function ShopCard({ slot, item }: ShopCardProps) {
  const { card, inner, photo, plus, heart, name, price, stroke } = slot;
  const { product } = item;
  const image = item.image ?? product.images?.[0];
  const productLink = `/product/${product.id}`;
  const bag = useShoppingBag();
  const added = bag.inCart(product.id);

  return (
    <article
      className="shop-card"
      style={{ ...box(card[0], card[1], card[2], card[3], card[4]), borderRadius: u(card[5]), background: card[6] }}
    >
      <Link to={productLink} className="shop-card__link" aria-label={product.name}>
        {inner && (
          <span
            className="shop-card__inner"
            style={{ ...box(inner[0], inner[1], inner[2], inner[3], inner[4]), borderRadius: u(inner[5]), background: inner[6] }}
          />
        )}
        <span
          className="shop-card__photo"
          style={{
            ...box(photo[0], photo[1], photo[2], photo[3], photo[4]),
            borderRadius: u(photo[5]),
            background: photo[6] ?? undefined,
          }}
        >
          {image && <img src={image} alt="" ref={markIfLoaded} onLoad={markLoaded} />}
        </span>
        {stroke && (
          <span
            className="shop-card__stroke"
            style={{
              ...box(stroke[0], stroke[1], stroke[2], stroke[3], stroke[4]),
              borderRadius: u(stroke[5]),
              borderWidth: u(stroke[6]),
            }}
          />
        )}
        <span className="shop-card__name" style={{ ...box(name[0], name[1], name[2]), fontSize: u(name[3]), color: name[4] }}>
          {product.name}
        </span>
        <span className="shop-card__price" style={{ ...box(price[0], price[1], price[2]), fontSize: u(price[3]), color: price[4] }}>
          {formatPrice(product.price)}
        </span>
      </Link>

      <button
        type="button"
        className="shop-plus"
        style={box(plus[0], plus[1], plus[2], plus[3], plus[4])}
        aria-label={added ? `Remove ${product.name} from cart` : `Add ${product.name} to cart`}
        aria-pressed={added}
        disabled={product.price === null}
        onClick={() => void bag.toggleCart(product.id, product.name)}
      >
        <span className="shop-plus__dot" style={box(plus[5] - plus[0], plus[6] - plus[1], 0, plus[7], plus[8])} />
        <span className="shop-plus__sign" style={{ ...box(plus[9] - plus[0], plus[10] - plus[1]), fontSize: u(plus[11]) }}>
          {added ? "✓" : "+"}
        </span>
      </button>

      {heart && (
        <HeartButton
          productName={product.name}
          productId={product.id}
          size={heart[3]}
          style={box(heart[0], heart[1], heart[2])}
        />
      )}
    </article>
  );
}

/** Card outline shown while the products are still loading. */
export function ShopCardSkeleton({ slot }: { slot: CardSlot }) {
  const { card, inner, photo } = slot;

  return (
    <div
      className="shop-card shop-card--skeleton"
      style={{ ...box(card[0], card[1], card[2], card[3], card[4]), borderRadius: u(card[5]), background: card[6] }}
      aria-hidden="true"
    >
      {inner && (
        <span
          className="shop-card__inner"
          style={{ ...box(inner[0], inner[1], inner[2], inner[3], inner[4]), borderRadius: u(inner[5]), background: inner[6] }}
        />
      )}
      <span
        className="shop-card__photo"
        style={{ ...box(photo[0], photo[1], photo[2], photo[3], photo[4]), borderRadius: u(photo[5]) }}
      />
      <span className="shop-card__bar" style={box(card[3] * 0.3, card[4] - 62, 0, card[3] * 0.4, 18)} />
      <span className="shop-card__bar" style={box(card[3] * 0.42, card[4] - 36, 0, card[3] * 0.16, 16)} />
    </div>
  );
}
