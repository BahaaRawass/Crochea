import { useId, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useShoppingBag } from "../../hooks/useShoppingBag";
import { HEART_PATH } from "./icons";
import { u } from "./layout";

type HeartButtonProps = {
  productName: string;
  /** The shop product it saves to the wishlist (needs an account). Without it the heart only lights up. */
  productId?: number | null;
  size: number;
  style: CSSProperties;
};

/** Wishlist heart: white with a pink outline, as in the design; filled when saved. */
export function HeartButton({ productName, productId, size, style }: HeartButtonProps) {
  const bag = useShoppingBag();
  const [liked, setLiked] = useState(false);
  const saved = productId ? bag.inWishlist(productId) : liked;

  return (
    <button
      type="button"
      className="home-heart"
      style={{ ...style, width: u(size), height: u(size) }}
      aria-label={saved ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault();
        if (productId) void bag.toggleWishlist(productId, productName);
        else setLiked((value) => !value);
      }}
    >
      <svg viewBox="0 0 31.5695 31.5695" aria-hidden="true">
        <path
          d={HEART_PATH}
          strokeWidth="2.55969"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

type PlusButtonProps = {
  label: string;
  /** The shop product it adds to the cart (needs an account). */
  productId?: number;
  /** Used instead of adding to the cart (e.g. "Browse Bags"). */
  onClick?: () => void;
  outer: [number, number];
  inner: [number, number];
  fontSize: number;
  style: CSSProperties;
};

/** The white ring + pink dot + "+" used on every product card. */
export function PlusButton({
  label,
  productId,
  onClick,
  outer,
  inner,
  fontSize,
  style,
}: PlusButtonProps) {
  const bag = useShoppingBag();
  const added = productId ? bag.inCart(productId) : false;

  return (
    <button
      type="button"
      className="home-plus"
      style={{ ...style, width: u(outer[0]), height: u(outer[1]) }}
      aria-label={added ? label.replace(/^Add (.*) to cart$/, "Remove $1 from cart") : label}
      aria-pressed={productId ? added : undefined}
      onClick={(event) => {
        event.preventDefault();
        if (onClick) onClick();
        else if (productId) void bag.toggleCart(productId, label.replace(/^Add (.*) to cart$/, "$1"));
      }}
    >
      <span
        className="home-plus__dot"
        style={{ width: u(inner[0]), height: u(inner[1]) }}
      />
      <span className="home-plus__sign" style={{ fontSize: u(fontSize) }}>
        {added ? "✓" : "+"}
      </span>
    </button>
  );
}

type SeeMoreProps = {
  to: string;
  outlined?: boolean;
  style: CSSProperties;
};

/** "See more →" pill button. */
export function SeeMoreLink({ to, outlined = false, style }: SeeMoreProps) {
  return (
    <Link
      to={to}
      className={`home-see-more${outlined ? " home-see-more--outlined" : ""}`}
      style={style}
    >
      <span className="home-see-more__label">See more</span>
      <img
        className="home-see-more__arrow"
        src="/images/home/arrow-right.svg"
        alt=""
      />
    </Link>
  );
}

const STAR_POINTS =
  "0,-14.878 3.3403,-4.5976 14.1498,-4.5976 5.4047,1.7561 8.745,12.0365 0,5.6829 -8.745,12.0365 -5.4047,1.7561 -14.1498,-4.5976 -3.3403,-4.5976";
const STAR_CENTRES = [14.878, 45.8738, 78.1095, 109.105, 140.101];

/** Five yellow stars: filled up to the rating, outlined after it. */
export function Stars({ rating, style }: { rating: number; style: CSSProperties }) {
  const clipId = useId();

  return (
    <svg
      className="home-stars"
      style={style}
      viewBox="0 0 154.979 29.7562"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      <defs>
        <clipPath id={clipId}>
          <polygon points={STAR_POINTS} />
        </clipPath>
      </defs>
      {STAR_CENTRES.map((x, index) => (
        <g key={x} transform={`translate(${x} 14.878)`}>
          {index < rating ? (
            <polygon points={STAR_POINTS} fill="#FFEF0B" />
          ) : (
            <polygon
              points={STAR_POINTS}
              fill="none"
              stroke="#FFEF0B"
              strokeWidth="4.95932"
              clipPath={`url(#${clipId})`}
            />
          )}
        </g>
      ))}
    </svg>
  );
}
