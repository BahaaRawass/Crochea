import type { SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import type { LibraryDesign } from "../../types/library";
import { HeartButton } from "../home/HomeParts";
import { u } from "../home/layout";
import { box } from "../shop/place";
import { timeAgo } from "./timeAgo";

export const CARD_W = 300;
export const CARD_H = 470;

function markLoaded(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.dataset.loaded = "true";
}

function markIfLoaded(img: HTMLImageElement | null) {
  if (img?.complete && img.naturalWidth > 0) img.dataset.loaded = "true";
}

type LibraryCardProps = {
  design: LibraryDesign;
  x: number;
  y: number;
  tilt: number;
};

/** One design of the Library: picture, AI or Customized badge, what was asked or chosen, and who made it. */
export default function LibraryCard({ design, x, y, tilt }: LibraryCardProps) {
  const ai = design.kind === "ai";
  const choices = [design.size, design.yarn].filter(Boolean).join(" · ");

  return (
    <article className="library-card" style={{ ...box(x, y, tilt, CARD_W, CARD_H), borderRadius: u(30) }}>
      <div className="library-card__photo" style={{ ...box(12, 12, 0, 276, 276), borderRadius: u(24) }}>
        <img src={design.image} alt={design.title} loading="lazy" ref={markIfLoaded} onLoad={markLoaded} />
      </div>
      <span className={`library-badge${ai ? " library-badge--ai" : ""}`} style={box(24, 24)}>
        {ai ? "✦ AI design" : "Customized"}
      </span>
      <HeartButton productName={design.title} productId={design.product_id} size={31} style={box(245, 24)} />

      <h3 className="library-card__title" style={box(20, 304, 0, 260)}>
        {design.product_id ? <Link to={`/product/${design.product_id}`}>{design.title}</Link> : design.title}
      </h3>

      {ai ? (
        // The creator's own words come first; otherwise what they asked the AI.
        design.description ? (
          <p className="library-card__description library-card__description--two" style={box(20, 338, 0, 260)} title={design.prompt ?? undefined}>
            {design.description}
          </p>
        ) : (
          design.prompt && (
            <p className="library-card__prompt" style={box(20, 338, 0, 260)}>
              “{design.prompt}”
            </p>
          )
        )
      ) : (
        <>
          <p className="library-card__choices" style={box(20, 338, 0, 260)} title={design.elements ?? undefined}>
            {design.colors.map((colour) => (
              <span key={colour.name} className="library-swatch" style={{ background: colour.hex }} title={colour.name} aria-label={colour.name} />
            ))}
            {choices && <span>{choices}</span>}
          </p>
          {design.description && (
            <p className="library-card__description" style={box(20, 370, 0, 260)} title={design.description}>
              {design.description}
            </p>
          )}
        </>
      )}

      <span className="library-card__divider" style={box(20, 400, 0, 260, 1.5)} aria-hidden="true" />

      <p className="library-card__creator" style={box(20, 416)}>
        <span className="library-avatar" aria-hidden="true">
          {design.creator_name.charAt(0).toUpperCase()}
        </span>
        <span className="library-card__name">{design.creator_name}</span>
        <time dateTime={design.created_at}>· {timeAgo(design.created_at)}</time>
      </p>
      {design.ordered && (
        <span className="library-ordered" style={{ ...box(280, 419), translate: "-100% 0" }}>
          Ordered
        </span>
      )}
    </article>
  );
}

/** Card outline shown while designs load. */
export function LibraryCardSkeleton({ x, y, tilt }: Omit<LibraryCardProps, "design">) {
  return (
    <div className="library-card library-card--skeleton" style={{ ...box(x, y, tilt, CARD_W, CARD_H), borderRadius: u(30) }} aria-hidden="true">
      <div className="library-card__photo" style={{ ...box(12, 12, 0, 276, 276), borderRadius: u(24) }} />
      <span className="library-bar" style={box(20, 310, 0, 180, 20)} />
      <span className="library-bar" style={box(20, 346, 0, 240, 14)} />
      <span className="library-bar" style={box(20, 424, 0, 140, 14)} />
    </div>
  );
}
