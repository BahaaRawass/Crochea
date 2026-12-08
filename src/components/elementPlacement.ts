/*
 * Where the crochet elements (geese, bows, flowers, hearts, stars) sit on a
 * piece's photo. Used by the live preview (ElementDecorations) and by the
 * picture made when a design is shared or added to the cart.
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

/** How big each element is, as a share of the photo size. */
export const ELEMENT_SCALE = 0.15;

/**
 * Centre of every patch as a share of the photo square (0–1), with its tilt.
 * area = the part of the photo where the piece itself is: [left, top, right, bottom].
 */
export function placeElements(elements: string[], area: [number, number, number, number]) {
  const [areaLeft, areaTop, areaRight, areaBottom] = area;
  return elements.flatMap((name) =>
    (spots[name] ?? []).map(([u, v], index) => ({
      name,
      index,
      x: areaLeft + u * (areaRight - areaLeft),
      y: areaTop + v * (areaBottom - areaTop),
      rotate: tilts[(index + name.length) % tilts.length],
    })),
  );
}
