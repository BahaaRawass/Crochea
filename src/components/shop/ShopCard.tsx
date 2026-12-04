import { Link } from "react-router-dom";
import type { ShopShowcaseItem } from "../../types/shop";
import { HeartButton } from "../home/HomeParts";
import { formatPrice, u } from "../home/layout";
import { box } from "./place";
import type { CardSlot } from "./types";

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
          {image && <img src={image} alt="" loading="lazy" />}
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
        aria-label={`Add ${product.name} to cart`}
      >
        <span className="shop-plus__dot" style={box(plus[5] - plus[0], plus[6] - plus[1], 0, plus[7], plus[8])} />
        <span className="shop-plus__sign" style={{ ...box(plus[9] - plus[0], plus[10] - plus[1]), fontSize: u(plus[11]) }}>
          +
        </span>
      </button>

      {heart && (
        <HeartButton
          productName={product.name}
          size={heart[3]}
          style={box(heart[0], heart[1], heart[2])}
        />
      )}
    </article>
  );
}
