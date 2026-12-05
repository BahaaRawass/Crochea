/*
 * Page-level shapes of each Shop view, in design pixels of its Figma frame
 * (y includes the 118px header strip). Category frames differ by a few pixels,
 * so each keeps its own numbers.
 */

/** Left edges of the 11 pink stripes in the "All" frame. */
export const STRIPE_LEFTS = [1485, 660, 1320, 495, 1155, 330, 990, 165, 825, 0, 1650];

/** Bahaa's footer covers the last 353 design pixels of every frame. */
export const FOOTER_HEIGHT = 353;

type WavePair = { left: [number, number]; right: [number, number] };

export type CategoryView = {
  frameHeight: number;
  backdrop: [number, number, number, number];
  lightWaves: WavePair;
  stripes: { dx: number; bottom: number; height: number };
  stripesTopWaves: WavePair;
  stripesBottomWaves: WavePair;
  panel: [number, number];
  arrivalsTitle: [number, number];
};

const sharedLight: WavePair = { left: [-176, 1182], right: [1121.92, 1182.31] };
const sharedLight2: WavePair = { left: [-176, 1183], right: [1121.92, 1183.31] };

export const CATEGORY_VIEWS: Record<number, CategoryView> = {
  // Bags
  1: {
    frameHeight: 3262,
    backdrop: [-1, 47, 1779, 1161],
    lightWaves: sharedLight,
    stripes: { dx: -4.9, bottom: 2890.44, height: 956.42 },
    stripesTopWaves: { left: [-96.12, 1915.22], right: [1201.88, 1916.22] },
    stripesBottomWaves: { left: [-61.9, 2860.44], right: [1236.1, 2861.44] },
    panel: [226, 2042],
    arrivalsTitle: [651, 2064],
  },
  // Flowers
  2: {
    frameHeight: 3262,
    backdrop: [-1, 47, 1779, 1156],
    lightWaves: sharedLight2,
    stripes: { dx: -3.51, bottom: 2889.72, height: 956.42 },
    stripesTopWaves: { left: [-94.74, 1914.49], right: [1203.27, 1915.49] },
    stripesBottomWaves: { left: [-60.51, 2859.72], right: [1237.49, 2860.72] },
    panel: [227, 2042],
    arrivalsTitle: [652, 2064],
  },
  // Accessories
  3: {
    frameHeight: 3262,
    backdrop: [-1, 62, 1779, 1144],
    lightWaves: sharedLight2,
    stripes: { dx: -1.78, bottom: 2899.22, height: 956.42 },
    stripesTopWaves: { left: [-93, 1924], right: [1205, 1925] },
    stripesBottomWaves: { left: [-58.78, 2869.22], right: [1239.22, 2870.22] },
    panel: [227, 2042],
    arrivalsTitle: [652, 2064],
  },
  // Home Decor
  4: {
    frameHeight: 3246,
    backdrop: [-1, 47, 1779, 1160],
    lightWaves: sharedLight2,
    stripes: { dx: 1, bottom: 2909.23, height: 971.37 },
    stripesTopWaves: { left: [-166, 1915], right: [1131.92, 1915.31] },
    stripesBottomWaves: { left: [-57, 2884], right: [1241, 2885] },
    panel: [226, 2043],
    arrivalsTitle: [651, 2073],
  },
  // Clothes
  5: {
    frameHeight: 3262,
    backdrop: [-1, 52, 1779, 1153],
    lightWaves: sharedLight2,
    stripes: { dx: 1, bottom: 2873.54, height: 937.54 },
    stripesTopWaves: { left: [-166, 1911], right: [1131.92, 1911.31] },
    stripesBottomWaves: { left: [-57, 2859], right: [1241, 2860] },
    panel: [226, 2050],
    arrivalsTitle: [652, 2072],
  },
  // Plushies
  6: {
    frameHeight: 3262,
    backdrop: [-4, 61, 1779, 1149],
    lightWaves: { left: [-166, 1183], right: [1131.92, 1183.31] },
    stripes: { dx: 2, bottom: 2913.1, height: 968.1 },
    stripesTopWaves: { left: [-166, 1915], right: [1131.92, 1915.31] },
    stripesBottomWaves: { left: [-57, 2892], right: [1241, 2893] },
    panel: [226, 2043],
    arrivalsTitle: [651, 2071],
  },
  // Best seller
  7: {
    frameHeight: 3246,
    backdrop: [-1, 47, 1779, 1157],
    lightWaves: sharedLight2,
    stripes: { dx: 1, bottom: 2901, height: 966.61 },
    stripesTopWaves: { left: [-166, 1908], right: [1131.92, 1908.31] },
    stripesBottomWaves: { left: [-57, 2876], right: [1241, 2877] },
    panel: [226, 2043],
    arrivalsTitle: [651, 2073],
  },
};

/** The "All" frame is 3707 tall. */
export const ALL_FRAME_HEIGHT = 3707;
