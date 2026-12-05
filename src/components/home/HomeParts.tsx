import { useId, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { HEART_PATH } from "./icons";
import { u } from "./layout";

type HeartButtonProps = {
  productName: string;
  size: number;
  style: CSSProperties;
};

/** Wishlist heart: white with a pink outline, as in the design. */
export function HeartButton({ productName, size, style }: HeartButtonProps) {
  const [saved, setSaved] = useState(false);

  return (
    <button
      type="button"
      className="home-heart"
      style={{ ...style, width: u(size), height: u(size) }}
      aria-label={`Add ${productName} to wishlist`}
      aria-pressed={saved}
      onClick={() => setSaved((value) => !value)}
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
  outer: [number, number];
  inner: [number, number];
  fontSize: number;
  style: CSSProperties;
};

/** The white ring + pink dot + "+" used on every product card. */
export function PlusButton({
  label,
  outer,
  inner,
  fontSize,
  style,
}: PlusButtonProps) {
  return (
    <button
      type="button"
      className="home-plus"
      style={{ ...style, width: u(outer[0]), height: u(outer[1]) }}
      aria-label={label}
    >
      <span
        className="home-plus__dot"
        style={{ width: u(inner[0]), height: u(inner[1]) }}
      />
      <span className="home-plus__sign" style={{ fontSize: u(fontSize) }}>
        +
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
