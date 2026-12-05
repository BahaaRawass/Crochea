import type { JSX } from "react";
import { box } from "../utils/figmaLayout";

/*
 * Draws the chosen crochet elements (geese, bows, flowers, hearts, stars)
 * on top of a product photo, so the preview changes when you pick them.
 * left / top / size = the photo's square, in Figma pixels.
 * area = the part of the photo where the piece itself is (so the patches
 *        land on the bag / cardigan, not on the background), as shares of
 *        the square: [left, top, right, bottom].
 *
 * To look like crocheted patches sewn onto the piece (not stickers), each
 * shape gets:
 *   - a yarn texture (the "crochet-yarn" SVG filter below),
 *   - a dashed "stitched" edge,
 *   - a soft shadow and a slight tilt.
 */

// Where each element goes, inside the piece's "body" area
// (0 = left/top of that area, 1 = right/bottom). Every element has its own
// spots, so several elements don't cover each other.
const spots: Record<string, Array<[number, number]>> = {
  Bows: [[0, 0], [1, 0]],
  Stars: [[0.5, 0], [0.5, 1]],
  Hearts: [[0, 0.33], [1, 0.67]],
  Flowers: [[1, 0.33], [0, 0.67]],
  Geese: [[0.5, 0.45], [0.95, 1]],
};

// A small tilt for each spot, so the patches look hand-sewn.
const tilts = [-12, 9, -6, 14];

// How big each element is, as a share of the photo size.
const SCALE = 0.15;

// Dashed line that looks like the stitches around a crochet patch.
const stitch = {
  stroke: "rgb(90 40 50 / 45%)",
  strokeWidth: 0.9,
  strokeDasharray: "1.6 1.3",
  strokeLinecap: "round" as const,
};

/** Hidden SVG that holds the yarn texture used by every shape. */
function YarnTexture() {
  return (
    <svg className="build-deco__defs" aria-hidden="true" focusable="false">
      <defs>
        <filter id="crochet-yarn" x="-15%" y="-15%" width="130%" height="130%">
          {/* Bumpy noise = the loops of the yarn */}
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          {/* Light it from the top-left so the bumps get highlights and shadows */}
          <feDiffuseLighting in="noise" lightingColor="white" surfaceScale="2.2" result="light">
            <feDistantLight azimuth="225" elevation="55" />
          </feDiffuseLighting>
          <feComposite in="light" in2="SourceGraphic" operator="in" result="lightInShape" />
          {/* Mix the texture into the shape's own colour */}
          <feBlend in="SourceGraphic" in2="lightInShape" mode="multiply" />
        </filter>
      </defs>
    </svg>
  );
}

function Goose() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <g filter="url(#crochet-yarn)">
        <ellipse cx="22" cy="27" rx="13" ry="9" fill="#f7f4ef" />
        <path d="M14 26 C 12 18, 12 12, 15 9" fill="none" stroke="#f7f4ef" strokeWidth="6" strokeLinecap="round" />
        <circle cx="16" cy="8" r="5" fill="#f7f4ef" />
        <path d="M20 7 L27 9 L20 11 Z" fill="#f5a623" />
      </g>
      <ellipse cx="22" cy="27" rx="13" ry="9" fill="none" {...stitch} />
      <circle cx="16" cy="8" r="5" fill="none" {...stitch} />
      <circle cx="16.5" cy="7" r="1" fill="#222" />
    </svg>
  );
}

function Bow() {
  const loop = "M20 20 C 13 9, 4 8, 4 14 C 4 20, 4 26, 4 26 C 4 32, 13 31, 20 20 Z";
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <g filter="url(#crochet-yarn)">
        <path d={loop} fill="#ff8fa6" />
        <path d={loop} fill="#ff8fa6" transform="matrix(-1 0 0 1 40 0)" />
        <ellipse cx="20" cy="20" rx="4.5" ry="5.5" fill="#f2738f" />
      </g>
      <path d={loop} fill="none" {...stitch} />
      <path d={loop} fill="none" {...stitch} transform="matrix(-1 0 0 1 40 0)" />
    </svg>
  );
}

function Flower() {
  const angles = [0, 72, 144, 216, 288];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <g filter="url(#crochet-yarn)">
        {angles.map((angle) => (
          <ellipse key={angle} cx="20" cy="10.5" rx="6.5" ry="9" fill="#fbf7f2" transform={`rotate(${angle} 20 20)`} />
        ))}
        <circle cx="20" cy="20" r="6" fill="#ffd24d" />
      </g>
      {angles.map((angle) => (
        <ellipse key={angle} cx="20" cy="10.5" rx="6.5" ry="9" fill="none" {...stitch} transform={`rotate(${angle} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="6" fill="none" {...stitch} />
    </svg>
  );
}

function Heart() {
  const heart =
    "M15.78 10.12C13.15 3.95 3.95 4.6 3.95 12.5c0 7.89 11.83 14.47 11.83 14.47s11.84-6.58 11.84-14.47c0-7.9-9.21-8.55-11.84-2.38Z";
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d={heart} fill="#ff8fa6" filter="url(#crochet-yarn)" />
      <path d={heart} fill="none" {...stitch} />
    </svg>
  );
}

function Star() {
  const star = "M20 4 L24.7 15 L36.5 15.6 L27.3 23.4 L30.4 35 L20 28.4 L9.6 35 L12.7 23.4 L3.5 15.6 L15.3 15 Z";
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {/* The thick same-colour stroke rounds the points, like a crocheted star */}
      <path d={star} fill="#ffd24d" stroke="#ffd24d" strokeWidth="3" strokeLinejoin="round" filter="url(#crochet-yarn)" />
      <path d={star} fill="none" {...stitch} strokeLinejoin="round" />
    </svg>
  );
}

const shapes: Record<string, () => JSX.Element> = {
  Geese: Goose,
  Bows: Bow,
  Flowers: Flower,
  Hearts: Heart,
  Stars: Star,
};

export default function ElementDecorations({
  elements,
  left,
  top,
  size,
  area = [0.3, 0.45, 0.7, 0.85],
}: {
  elements: string[];
  left: number;
  top: number;
  size: number;
  area?: [number, number, number, number];
}) {
  const [areaLeft, areaTop, areaRight, areaBottom] = area;
  const shapeSize = size * SCALE;

  return (
    <>
      <YarnTexture />
      {elements.flatMap((name) => {
        const Shape = shapes[name];
        if (!Shape) return [];
        return (spots[name] ?? []).map(([u, v], index) => {
          // Turn the spot inside the body area into a spot on the photo.
          const x = areaLeft + u * (areaRight - areaLeft);
          const y = areaTop + v * (areaBottom - areaTop);
          return (
          <span
            key={`${name}-${index}`}
            className="build-deco"
            style={{
              ...box(
                left + x * size - shapeSize / 2,
                top + y * size - shapeSize / 2,
                shapeSize,
                shapeSize,
              ),
              rotate: `${tilts[(index + name.length) % tilts.length]}deg`,
            }}
          >
            <Shape />
          </span>
          );
        });
      })}
    </>
  );
}
