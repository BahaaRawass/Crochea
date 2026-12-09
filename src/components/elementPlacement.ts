import { OUTLINE_GRID, type PieceOutline } from "../hooks/usePhotoShape";

/*
 * Where the crochet elements (geese, bows, flowers, hearts, stars) sit on a
 * piece's photo. Used by the live preview (ElementDecorations) and by the
 * picture made when a design is shared or added to the cart.
 *
 * With the piece's outline (read from its photo, see usePhotoShape):
 *  - every patch is placed fully INSIDE the piece, away from its edges,
 *  - patches are spread out evenly and don't cover each other,
 *  - their size follows the size of the piece (smaller on a small bag),
 *    and they shrink a little when there isn't room for all of them.
 * Without an outline (photo not read yet), fixed spots in the "area" are used.
 */

export type PlacedElement = {
  name: string;
  index: number;
  /** Centre of the patch, as a share of the preview square (0–1). */
  x: number;
  y: number;
  /** Size of the patch, as a share of the preview square. */
  size: number;
  /** Tilt in degrees, so the patches look hand-sewn. */
  rotate: number;
};

/** How big each element is when the piece's outline isn't known yet. */
export const ELEMENT_SCALE = 0.15;

// How many patches of each element are sewn on.
const COPIES = 2;

// Fixed spots used only without an outline, inside the "area"
// (0 = left/top of that area, 1 = right/bottom).
const fallbackSpots: Record<string, Array<[number, number]>> = {
  Bows: [[0, 0], [1, 0]],
  Stars: [[0.5, 0], [0.5, 1]],
  Hearts: [[0, 0.33], [1, 0.67]],
  Flowers: [[1, 0.33], [0, 0.67]],
  Geese: [[0.5, 0.45], [0.95, 1]],
};

// A small tilt for each patch, so they look hand-sewn.
const tilts = [-12, 9, -6, 14, -9, 5];

function placeInArea(elements: string[], area: [number, number, number, number]): PlacedElement[] {
  const [areaLeft, areaTop, areaRight, areaBottom] = area;
  return elements.flatMap((name) =>
    (fallbackSpots[name] ?? []).map(([u, v], index) => ({
      name,
      index,
      x: areaLeft + u * (areaRight - areaLeft),
      y: areaTop + v * (areaBottom - areaTop),
      size: ELEMENT_SCALE,
      rotate: tilts[(index + name.length) % tilts.length],
    })),
  );
}

/**
 * Tries to place every patch inside the piece with the given patch size.
 * Returns the spots (grid cells), or null if some patch didn't fit.
 */
function tryToPlace(outline: PieceOutline, count: number, patchSize: number) {
  const grid = OUTLINE_GRID;
  // A patch fits on a cell when the cell is at least "radius" cells from the edge.
  // The patch is drawn as a circle-ish shape, so 85% of its half-size is enough.
  const radius = (patchSize * grid) / 2 * 0.85;
  const candidates: number[] = [];
  for (let i = 0; i < outline.depth.length; i++) if (outline.depth[i] >= radius) candidates.push(i);
  if (candidates.length === 0) return null;

  // The middle of the piece (where the first patch goes).
  let centreX = 0;
  let centreY = 0;
  for (const cell of candidates) {
    centreX += cell % grid;
    centreY += Math.floor(cell / grid);
  }
  centreX /= candidates.length;
  centreY /= candidates.length;

  const spacing = patchSize * grid * 1.05; // patches never overlap
  const chosen: Array<[number, number]> = [];
  for (let n = 0; n < count; n++) {
    let best = -1;
    let bestScore = -Infinity;
    for (const cell of candidates) {
      const x = cell % grid;
      const y = Math.floor(cell / grid);
      let nearest = Infinity;
      for (const [cx, cy] of chosen) nearest = Math.min(nearest, Math.hypot(x - cx, y - cy));
      if (nearest < spacing) continue;
      // Spread out a little (not touching the others), but stay on the main
      // body of the piece: deep inside it and close to its middle, not on
      // thin parts like handles or straps.
      const spread = chosen.length ? Math.min(nearest, spacing * 1.4) : 0;
      const inside = Math.min(outline.depth[cell] - radius, radius * 1.5);
      const toMiddle = Math.hypot(x - centreX, y - centreY) * (chosen.length ? 0.35 : 1);
      // Slight preference for the lower part: the body of bags and toys,
      // not the hands, handles or ears at the top.
      const lower = (y - centreY) * 0.25;
      const score = spread + inside - toMiddle + lower;
      if (score > bestScore) {
        bestScore = score;
        best = cell;
      }
    }
    if (best < 0) return null;
    chosen.push([best % grid, Math.floor(best / grid)]);
  }
  return chosen;
}

/**
 * Centre, size and tilt of every patch, as shares of the preview square.
 * outline = the piece's outline (from its photo); area = fallback box.
 */
export function placeElements(
  elements: string[],
  area: [number, number, number, number],
  outline?: PieceOutline | null,
): PlacedElement[] {
  if (!outline || elements.length === 0) return placeInArea(elements, area);

  const names = elements.flatMap((name) => Array.from({ length: COPIES }, (_, index) => ({ name, index })));
  // Patch size follows the size of the piece, between 8% and 17% of the square.
  const pieceSize = Math.min(outline.width, outline.height);
  const fullSize = Math.min(0.17, Math.max(0.08, pieceSize * 0.3));
  const single = elements.map((name) => ({ name, index: 0 }));

  // Best first: two of each at full size; then one of each at full size;
  // then a little smaller (so patches never go off the piece or onto a handle).
  const tries: Array<[typeof names, number]> = [
    [names, fullSize],
    [single, fullSize],
    [names, fullSize * 0.85],
    [single, fullSize * 0.85],
    [single, fullSize * 0.72],
    [single, fullSize * 0.6],
  ];
  for (const [list, patchSize] of tries) {
    const spots = tryToPlace(outline, list.length, patchSize);
    if (spots) return toPlaced(list, spots, patchSize);
  }
  return placeInArea(elements, area);
}

function toPlaced(names: Array<{ name: string; index: number }>, spots: Array<[number, number]>, size: number) {
  // Sort the spots top-to-bottom, left-to-right, so the same element's copies
  // end up in a tidy, balanced pattern on the piece.
  const order = spots
    .map((spot, i) => ({ spot, i }))
    .sort((a, b) => a.spot[1] - b.spot[1] || a.spot[0] - b.spot[0]);
  return names.map(({ name, index }, n) => {
    const [x, y] = order[n].spot;
    return {
      name,
      index,
      x: (x + 0.5) / OUTLINE_GRID,
      y: (y + 0.5) / OUTLINE_GRID,
      size,
      rotate: tilts[(n + name.length) % tilts.length],
    };
  });
}
