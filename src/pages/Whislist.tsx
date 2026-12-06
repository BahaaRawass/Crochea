import { products } from "../data/cartProducts";
import { useShoppingBag } from "../hooks/useShoppingBag";
import type { CSSProperties } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { box, px, text } from "../utils/figmaLayout";
import "../styles/figma-page.css";
import "./Whislist.css";

// Position of each card's top-left corner on the page.
const cardPositions = [
  { left: 226, top: 307.27 },
  { left: 549.29, top: 304.69 },
  { left: 872.57, top: 304.69 },
  { left: 1195.86, top: 304.69 },
];

const frame = { left: 7.72, top: 6.86, width: 290.7, height: 280.41 };

const photos = [
  { left: 32.6, top: 12.62, width: 246.67, height: 247.25 },
  frame,
  { left: 36.58, top: -23.35, width: 252.93, height: 319.14 },
  frame,
];

export default function Whislist() {
  useDocumentTitle("Wishlist");
  const { wishlist, lines, toggleCart, toggleWishlist } = useShoppingBag();
  const items = wishlist.flatMap(id => products.filter(item => item.id === id));

  return (
    <div className="figma-page wishlist">
      <div className={`figma-canvas wishlist__canvas${items.length > 4 ? " wishlist__canvas--two-rows" : ""}`}>
        {/* Pink background; it stretches down if the screen is taller than the design. */}
        <div className="wishlist__bg" style={{ left: 0, top: px(25), width: "100%", bottom: px(3) }} />

        <h1 className="figma-title wishlist__title" style={box(625, 143)}>
          Your Wishlist
        </h1>

        {items.length === 0 && (
          <p className="wishlist__empty" style={text(0, 420, 28, 1728)}>
            Your wishlist is empty. Tap the heart on a product to save it here.
          </p>
        )}

        <ul aria-label="Saved items">
          {items.map((item, index) => {
            const { left, top: firstRowTop } = cardPositions[index % 4];
            const top = firstRowTop + Math.floor(index / 4) * 400;
            const photo = photos[item.id - 1] ?? frame;
            // Shortcut: place something inside this card (x, y from the card's corner).
            const inCard = (x: number, y: number, w?: number, h?: number): CSSProperties =>
              box(left + x, top + y, w, h);
            const added = lines.some(line => line.id === item.id);

            return (
              <li key={item.id} className="wishlist-card">
                <div className="wishlist-card__back" style={inCard(0, 0, 306.14, 366.18)} />
                <div className="wishlist-card__frame" style={inCard(frame.left, frame.top, frame.width, frame.height)} />
                <img
                  className={photo === frame ? "wishlist-card__photo--frame" : undefined}
                  style={inCard(photo.left, photo.top, photo.width, photo.height)}
                  src={item.image}
                  alt={item.name}
                />

                <button
                  type="button"
                  className="wishlist-card__heart"
                  style={inCard(250.76, 23.52, 32.1, 32.1)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  onClick={() => toggleWishlist(item.id)}
                >
                  <svg viewBox="0 0 31.5695 31.5695" aria-hidden="true">
                    <path d="M15.7848 10.121C13.154 3.94598 3.94619 4.60368 3.94619 12.4961C3.94619 20.3885 15.7848 26.9657 15.7848 26.9657C15.7848 26.9657 27.6234 20.3885 27.6234 12.4961C27.6234 4.60368 18.4156 3.94598 15.7848 10.121Z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="wishlist-card__plus"
                  style={inCard(122.63, 252.11, 61.49, 61.49)}
                  aria-label={added ? `Remove ${item.name} from cart` : `Add ${item.name} to cart`}
                  aria-pressed={added}
                  onClick={() => toggleCart(item.id)}
                >
                  <span className="wishlist-card__plus-dot" style={{ width: px(45.04), height: px(45.04) }} />
                  <span className="wishlist-card__plus-sign" style={{ fontSize: px(37.77) }}>
                    {added ? "✓" : "+"}
                  </span>
                </button>

                <p className="wishlist-card__name" style={{ ...inCard(0, 308, 306.14), fontSize: px(25.15) }}>
                  {item.name}
                </p>
                <p className="wishlist-card__price" style={{ ...inCard(0, 334.5, 306.14), fontSize: px(23.15) }}>
                  {item.price}$
                </p>
              </li>
            );
          })}
        </ul>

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
