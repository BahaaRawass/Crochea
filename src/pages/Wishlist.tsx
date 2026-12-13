import { useShoppingBag } from "../hooks/useShoppingBag";
import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { box, px, text } from "../utils/figmaLayout";
import "../styles/figma-page.css";
import "./Whislist.css";
import { ShoppingCartIcon } from "lucide-react";

// Position of each card's top-left corner on the page.
const cardPositions = [
  { left: 226, top: 307.27 },
  { left: 549.29, top: 304.69 },
  { left: 872.57, top: 304.69 },
  { left: 1195.86, top: 304.69 },
];

const frame = { left: 7.72, top: 6.86, width: 290.7, height: 280.41 };

/** Each extra row of four cards adds this much height (Figma pixels). */
const ROW_HEIGHT = 400;

export default function Wishlist() {
  useDocumentTitle("Wishlist");
  const {
    ready,
    signedIn,
    wishlistProducts: items,
    inCart,
    toggleCart,
    toggleWishlist,
    addAllToCart,
  } = useShoppingBag();
  const [adding, setAdding] = useState(false);
  const rows = Math.max(1, Math.ceil(items.length / 4));
  const extra = (rows - 1) * ROW_HEIGHT;
  const allInCart =
    items.length > 0 &&
    items.every((item) => item.price === null || inCart(item.id));
  const message = !ready
    ? "Loading your wishlist…"
    : !signedIn
      ? "Log in to see your wishlist. Tap the heart on any product to save it here."
      : items.length === 0
        ? "Your wishlist is empty. Tap the heart on a product to save it here."
        : "";

  return (
    <div className="figma-page wishlist">
      <div
        className="figma-canvas wishlist__canvas"
        style={{ minHeight: px(824 + extra) }}
      >
        {/* Pink background; it stretches down if the screen is taller than the design. */}
        <div
          className="wishlist__bg"
          style={{ left: 0, top: px(25), width: "100%", bottom: px(3) }}
        />

        <h1 className="figma-title wishlist__title" style={box(625, 143)}>
          Your Wishlist
        </h1>

        {message && (
          <p
            className="wishlist__empty"
            style={text(0, 420, 28, 1728)}
            aria-busy={!ready}
          >
            {message}
          </p>
        )}
        {ready && !signedIn && (
          <Link
            className="wishlist__button"
            to="/login"
            state={{ from: "/wishlist" }}
            style={{ ...box(704, 520, 320, 58), fontSize: px(22) }}
          >
            Log in
          </Link>
        )}
        {ready && signedIn && items.length === 0 && (
          <Link
            className="wishlist__button"
            to="/shop"
            style={{ ...box(704, 520, 320, 58), fontSize: px(22) }}
          >
            Browse the shop
          </Link>
        )}

        <ul aria-label="Saved items">
          {items.map((item, index) => {
            const { left, top: firstRowTop } = cardPositions[index % 4];
            const top = firstRowTop + Math.floor(index / 4) * ROW_HEIGHT;
            // Shortcut: place something inside this card (x, y from the card's corner).
            const inCard = (
              x: number,
              y: number,
              w?: number,
              h?: number,
            ): CSSProperties => box(left + x, top + y, w, h);
            const added = inCart(item.id);

            return (
              <li key={item.id} className="wishlist-card">
                <div
                  className="wishlist-card__back"
                  style={inCard(0, 0, 306.14, 366.18)}
                />
                <div
                  className="wishlist-card__frame"
                  style={inCard(
                    frame.left,
                    frame.top,
                    frame.width,
                    frame.height,
                  )}
                />
                <Link
                  to={`/product/${item.id}`}
                  className="wishlist-card__photo-link"
                  style={inCard(
                    frame.left,
                    frame.top,
                    frame.width,
                    frame.height,
                  )}
                >
                  {item.image && (
                    <img
                      className="wishlist-card__photo--frame"
                      src={item.image}
                      alt={item.name}
                    />
                  )}
                </Link>

                <button
                  type="button"
                  className="wishlist-card__heart"
                  style={inCard(250.76, 23.52, 32.1, 32.1)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  onClick={() => void toggleWishlist(item.id, item.name)}
                >
                  <svg viewBox="0 0 31.5695 31.5695" aria-hidden="true">
                    <path d="M15.7848 10.121C13.154 3.94598 3.94619 4.60368 3.94619 12.4961C3.94619 20.3885 15.7848 26.9657 15.7848 26.9657C15.7848 26.9657 27.6234 20.3885 27.6234 12.4961C27.6234 4.60368 18.4156 3.94598 15.7848 10.121Z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="wishlist-card__plus"
                  style={inCard(122.63, 252.11, 61.49, 61.49)}
                  aria-label={
                    added
                      ? `Remove ${item.name} from cart`
                      : `Add ${item.name} to cart`
                  }
                  aria-pressed={added}
                  disabled={item.price === null}
                  onClick={() => void toggleCart(item.id, item.name)}
                >
                  <span
                    className="wishlist-card__plus-dot"
                    style={{ width: px(45.04), height: px(45.04) }}
                  />
                  <span
                    className="wishlist-card__plus-sign"
                    style={{ fontSize: px(37.77) }}
                  >
                    {added ? "✓" : "+"}
                  </span>
                </button>

                <p
                  className="wishlist-card__name"
                  style={{ ...inCard(0, 308, 306.14), fontSize: px(25.15) }}
                >
                  {item.name}
                </p>
                <p
                  className="wishlist-card__price"
                  style={{ ...inCard(0, 334.5, 306.14), fontSize: px(23.15) }}
                >
                  {item.price === null ? "Price on request" : `${item.price}$`}
                </p>
              </li>
            );
          })}
        </ul>

        {items.length > 0 && (
          <button
            type="button"
            className="wishlist__button"
            style={{ ...box(704, 712 + extra, 320, 58), fontSize: px(22) }}
            disabled={adding || allInCart}
            onClick={async () => {
              setAdding(true);
              await addAllToCart();
              setAdding(false);
            }}
          >
            {adding ? (
              "Adding…"
            ) : allInCart ? (
              "✓ All in your cart"
            ) : (
              <div className="flex justify-center items-center gap-2">
                <ShoppingCartIcon size={30} /> Add all to cart
              </div>
            )}
          </button>
        )}

        {/* Wave just above the footer */}
        <img
          className="figma-wave"
          style={{ left: px(-235), bottom: px(-17.55), width: px(2080) }}
          src="/images/wishlist/wave-band.svg"
          alt=""
        />
      </div>
    </div>
  );
}
