import type { CSSProperties } from "react";

/*
 * Helpers for pages copied from the Crochea Figma file.
 * All numbers are Figma pixels, measured from the top-left corner of
 * the page's frame (1728px wide). They scale with the screen width.
 */

/** A length in Figma pixels. */
export const px = (n: number) => `calc(${n} * var(--u))`;

/** Place a box at its Figma position (left, top, width, height). */
export function box(
  left: number,
  top: number,
  width?: number,
  height?: number,
): CSSProperties {
  return {
    left: px(left),
    top: px(top),
    width: width === undefined ? undefined : px(width),
    height: height === undefined ? undefined : px(height),
  };
}

/** Place a box by its centre point, optionally rotated (degrees). */
export function centredBox(
  centreX: number,
  centreY: number,
  width: number,
  height: number,
  rotate = 0,
): CSSProperties {
  return {
    ...box(centreX - width / 2, centreY - height / 2, width, height),
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
  };
}

/** Same as box(), plus a font size in Figma pixels. */
export function text(
  left: number,
  top: number,
  fontSize: number,
  width?: number,
): CSSProperties {
  return { ...box(left, top, width), fontSize: px(fontSize) };
}
