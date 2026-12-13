import { useState } from "react";
import { Link } from "react-router-dom";
import { useShoppingBag } from "../../hooks/useShoppingBag";
import type { ProductDetails } from "../../types/products";
import { preloadArPage } from "../ar/preload";
import QuantityInput from "../bag/QuantityInput";
import { HEART_PATH } from "../home/icons";
import { formatPrice } from "../home/layout";
import { box } from "../shop/place";

const MAX_QUANTITY = 10;
const PERKS = ["Made to order", "Ships in 3–5 days", "Gift wrap available"];

/** Name, price, description, colours, quantity and "Add to cart" (the white panel of the design). */
export default function ProductInfo({ product }: { product: ProductDetails }) {
  const [quantity, setQuantity] = useState(1);
  const [colour, setColour] = useState(0);
  const bag = useShoppingBag();
  const saved = bag.inWishlist(product.id);
  const [adding, setAdding] = useState(false);
  const { colors } = product;

  return (
    <div className="product-info" style={box(900, 196, 0, 606)}>
      <div className="product-info__chips">
        {product.category && (
          <Link className="product-chip" to={`/shop?category=${product.category.id}`}>
            {product.category.name}
          </Link>
        )}
        <span className="product-chip product-chip--filled">{product.in_stock ? "In stock" : "Made to order"}</span>
      </div>

      <div className="product-info__title-row">
        <h1 className="product-info__name">{product.name}</h1>
        <p className="product-info__price">{product.price === null ? "Price on request" : formatPrice(product.price)}</p>
      </div>
      {product.description && <p className="product-info__description">{product.description}</p>}

      <hr className="product-info__divider" />

      {colors.length > 0 && (
        <fieldset className="product-colours">
          <legend>Colours</legend>
          {colors.map((item, index) => (
            <label key={item.name} className="product-swatch" title={item.name}>
              <input
                type="radio"
                name="product-colour"
                checked={index === colour}
                onChange={() => setColour(index)}
                aria-label={item.name}
              />
              <span style={{ background: item.hex }} />
            </label>
          ))}
          <span className="product-colours__names">{colors.map((item) => item.name).join(" · ")}</span>
        </fieldset>
      )}

      <div className="product-buy">
        <div className="product-quantity" role="group" aria-label="Quantity">
          <button
            type="button"
            aria-label="One less"
            disabled={quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            −
          </button>
          <QuantityInput name={product.name} quantity={quantity} max={MAX_QUANTITY} onCommit={setQuantity} />
          <button
            type="button"
            aria-label="One more"
            disabled={quantity >= MAX_QUANTITY}
            onClick={() => setQuantity((value) => Math.min(MAX_QUANTITY, value + 1))}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="product-add"
          disabled={product.price === null || adding}
          onClick={async () => {
            setAdding(true);
            await bag.addToCart(product.id, quantity, product.name);
            setAdding(false);
          }}
        >
          {adding ? "Adding…" : bag.inCart(product.id) ? "Add more to cart" : "Add to cart"}
        </button>
        <button
          type="button"
          className="product-wish"
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={saved}
          onClick={() => void bag.toggleWishlist(product.id, product.name)}
        >
          <svg viewBox="0 0 31.5695 31.5695" aria-hidden="true">
            <path d={HEART_PATH} strokeWidth="2.55969" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {product.model_url && (
        <Link
          className="product-ar"
          to={`/ar/${product.id}`}
          onPointerEnter={() => preloadArPage(product.model_url)}
          onFocus={() => preloadArPage(product.model_url)}
          onTouchStart={() => preloadArPage(product.model_url)}
        >
          📷 View in your room · 3D &amp; AR
        </Link>
      )}

      <ul className="product-perks">
        {PERKS.map((perk) => (
          <li key={perk}>{perk}</li>
        ))}
      </ul>

      {product.customizable && (
        <p className="product-custom">
          Want other colours or your name on it?{" "}
          <Link to={`/build-crochet/${product.id}`}>Customize it →</Link>
        </p>
      )}
    </div>
  );
}

/** Outline of the panel while the product loads. */
export function ProductInfoSkeleton() {
  return (
    <div className="product-info product-info--skeleton" style={box(900, 196, 0, 606)} aria-hidden="true">
      <span className="product-bar" style={{ width: "30%" }} />
      <span className="product-bar product-bar--title" style={{ width: "60%" }} />
      <span className="product-bar" style={{ width: "20%" }} />
      <span className="product-bar" style={{ width: "100%" }} />
      <span className="product-bar" style={{ width: "90%" }} />
      <span className="product-bar" style={{ width: "70%" }} />
    </div>
  );
}
