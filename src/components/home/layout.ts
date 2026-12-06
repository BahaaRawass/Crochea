import type { CSSProperties } from "react";

/*
 * The Home page is laid out on the 1728px-wide Figma frame ("Home").
 * Every length is written in design pixels and scaled with `--u`
 * (1 design pixel = 100cqw / 1728), so the page matches the design at
 * any desktop width.
 */

/** Height of the header strip in the design: page content starts below it. */
export const HEADER_HEIGHT = 118;

/** A length in design pixels. */
export const u = (px: number) => `calc(${px} * var(--u))`;

/** Absolutely place a box by its top-left corner. */
export function at(
  left: number,
  top: number,
  width?: number,
  height?: number,
): CSSProperties {
  return {
    left: u(left),
    top: u(top),
    width: width === undefined ? undefined : u(width),
    height: height === undefined ? undefined : u(height),
  };
}

/** Absolutely place a box by its centre, optionally rotated about that centre. */
export function centredAt(
  x: number,
  y: number,
  width: number,
  height: number,
  rotate = 0,
): CSSProperties {
  return {
    ...at(x - width / 2, y - height / 2, width, height),
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
  };
}

/** Same as `at`, using page coordinates from the Figma frame (y includes the header). */
export const onPage = (
  left: number,
  top: number,
  width?: number,
  height?: number,
) => at(left, top - HEADER_HEIGHT, width, height);

/** Same as `centredAt`, using page coordinates from the Figma frame. */
export const centredOnPage = (
  x: number,
  y: number,
  width: number,
  height: number,
  rotate = 0,
) => centredAt(x, y - HEADER_HEIGHT, width, height, rotate);

export function formatPrice(price: number | null) {
  return price === null ? "" : `${price}$`;
}
