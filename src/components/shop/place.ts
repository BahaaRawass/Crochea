import type { CSSProperties } from "react";
import { u } from "../home/layout";

/** Place a box by its top-left corner, rotated about that corner (as Figma does). */
export function box(
  x: number,
  y: number,
  rotate = 0,
  width?: number,
  height?: number,
): CSSProperties {
  return {
    left: u(x),
    top: u(y),
    width: width === undefined ? undefined : u(width),
    height: height === undefined ? undefined : u(height),
    transform: rotate ? `rotate(${rotate}deg)` : undefined,
  };
}
