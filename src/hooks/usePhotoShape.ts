import { useEffect, useState } from "react";

/*
 * Looks at a product photo once, to know how to customize it:
 *  - cutout:    true when the photo has a see-through background (a cut-out),
 *               false for a normal photo with a background.
 *  - lightness: how light the piece is (0 = black, 1 = white), used to recolour it.
 *  - area:      the box around the piece in the preview square
 *               ([left, top, right, bottom], 0–1).
 *  - outline:   which parts of the preview square are the piece itself (a grid),
 *               so the crochet elements are placed ON the piece, never outside it.
 *  - yarnMask:  a picture (same size as the photo) that is solid where the main
 *               yarn is and see-through everywhere else (skin, background,
 *               details in other colours). The new colour is painted only there,
 *               so a top on a person changes colour but the person doesn't.
 *
 * The preview square is how the page shows the photo:
 *  - cut-outs fill the square ("contain"),
 *  - photos with a background fill a rounded frame ("cover") that is
 *    FRAME.width wide and FRAME.height tall, starting at FRAME.x / FRAME.y.
 */

export const FRAME = { x: -40 / 320, y: 10 / 320, width: 400 / 320, height: 0.8 };
/** Number of rows and columns in the outline grid. */
export const OUTLINE_GRID = 48;

export type PieceOutline = {
  /** 1 = this cell of the grid is the piece, 0 = background. Row by row. */
  cells: Uint8Array;
  /** How far each cell is from the piece's edge, in cells (0 outside the piece). */
  depth: Float32Array;
  /** Width and height of the piece, as a share of the preview square. */
  width: number;
  height: number;
};

export type PhotoShape = {
  cutout: boolean;
  lightness: number;
  area: [number, number, number, number];
  outline: PieceOutline | null;
  /** Where the main yarn is (a PNG picture as a data: address), or null if unknown. */
  yarnMask: string | null;
};

// Used until the photo is read, and for photos that can't be read.
const DEFAULT_SHAPE: PhotoShape = {
  cutout: false,
  lightness: 0.5,
  area: [0.28, 0.4, 0.72, 0.76],
  outline: null,
  yarnMask: null,
};

const SAMPLE = 160; // the photo is read at this small size (fast)
const MASK_SAMPLE = 360; // the yarn mask is made at this size (sharper edges)
const cache = new Map<string, PhotoShape>();

type Pixels = { data: Uint8ClampedArray; width: number; height: number };

function readPixels(image: HTMLImageElement, sample = SAMPLE): Pixels | null {
  const scale = sample / Math.max(image.naturalWidth, image.naturalHeight);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, width, height);
  return { data: context.getImageData(0, 0, width, height).data, width, height };
}

/**
 * For photos with a background: the background colour is the average of the
 * photo's edges, and a pixel belongs to the piece when its colour is clearly
 * different from it.
 */
function backgroundTest({ data, width, height }: Pixels) {
  const ring = Math.max(2, Math.round(Math.min(width, height) * 0.04));
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= ring && x < width - ring && y >= ring && y < height - ring) continue;
      const i = (y * width + x) * 4;
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      n++;
    }
  }
  r /= n;
  g /= n;
  b /= n;
  return (i: number) => {
    const dr = data[i] - r;
    const dg = data[i + 1] - g;
    const db = data[i + 2] - b;
    return dr * dr + dg * dg + db * db > 42 * 42;
  };
}

/** Keeps only the biggest connected blob of piece cells (removes specks). */
function keepBiggestBlob(cells: Uint8Array, size: number) {
  const label = new Int32Array(cells.length).fill(-1);
  let best = -1;
  let bestCount = 0;
  let current = 0;
  const stack: number[] = [];
  for (let start = 0; start < cells.length; start++) {
    if (!cells[start] || label[start] !== -1) continue;
    let count = 0;
    stack.push(start);
    label[start] = current;
    while (stack.length) {
      const cell = stack.pop() as number;
      count++;
      const x = cell % size;
      const y = Math.floor(cell / size);
      const next = [x > 0 ? cell - 1 : -1, x < size - 1 ? cell + 1 : -1, y > 0 ? cell - size : -1, y < size - 1 ? cell + size : -1];
      for (const other of next) {
        if (other >= 0 && cells[other] && label[other] === -1) {
          label[other] = current;
          stack.push(other);
        }
      }
    }
    if (count > bestCount) {
      bestCount = count;
      best = current;
    }
    current++;
  }
  for (let i = 0; i < cells.length; i++) cells[i] = label[i] === best ? 1 : 0;
}

/** Distance of every piece cell to the nearest edge of the piece (in cells). */
function depthOf(cells: Uint8Array, size: number) {
  const depth = new Float32Array(cells.length);
  const far = size * 2;
  for (let i = 0; i < cells.length; i++) depth[i] = cells[i] ? far : 0;
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= size || y >= size ? 0 : depth[y * size + x]);
  // Two passes (top-left → bottom-right, then back), the usual "chamfer" distance.
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (!depth[i]) continue;
      depth[i] = Math.min(depth[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414);
    }
  }
  for (let y = size - 1; y >= 0; y--) {
    for (let x = size - 1; x >= 0; x--) {
      const i = y * size + x;
      if (!depth[i]) continue;
      depth[i] = Math.min(depth[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414);
    }
  }
  return depth;
}

/* ---------------- Finding the main yarn in the photo ---------------- */

/** sRGB (0–255) to Lab colour (L 0–100), which matches how people see colour differences. */
function toLab(r: number, g: number, b: number): [number, number, number] {
  const linear = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const R = linear(r);
  const G = linear(g);
  const B = linear(b);
  const x = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047;
  const y = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  const z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

/**
 * Colour difference, caring less about light/dark than about the colour itself,
 * because the same yarn is lighter in the light and darker in the stitches' shadows.
 */
function difference(a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number) {
  const dL = (a[i] - b[j]) * 0.3;
  const da = a[i + 1] - b[j + 1];
  const db = a[i + 2] - b[j + 2];
  return Math.sqrt(dL * dL + da * da + db * db);
}

/** Skin tones: warm (orange-ish), medium saturation (a common photo rule). */
function looksLikeSkin(L: number, a: number, b: number) {
  const hue = (Math.atan2(b, a) * 180) / Math.PI; // 0 = red, 90 = yellow
  const chroma = Math.hypot(a, b);
  return L > 20 && L < 90 && hue > 25 && hue < 75 && chroma > 10 && chroma < 50;
}

/**
 * Finds the main yarn of the piece and makes the yarn mask:
 *  1. groups the colours of the piece (k-means), giving more weight to the
 *     middle of the photo and less to skin-coloured groups,
 *  2. the biggest group is the main yarn,
 *  3. every pixel close to that colour (and connected to the main area) is yarn,
 *  4. small holes (the shadows between stitches) are filled and the edge is softened.
 */
function findYarn(image: HTMLImageElement, cutout: boolean) {
  const pixels = readPixels(image, MASK_SAMPLE);
  if (!pixels) return null;
  const { data, width, height } = pixels;
  const total = width * height;
  const lab = new Float32Array(total * 3);
  for (let p = 0; p < total; p++) {
    const [L, A, B] = toLab(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
    lab[p * 3] = L;
    lab[p * 3 + 1] = A;
    lab[p * 3 + 2] = B;
  }
  // Cut-outs: the piece is every solid pixel.
  // Photos: any pixel can be the piece. Crochet always has texture (stitches,
  // holes, loops) while walls and backgrounds are smooth, so only textured
  // pixels count ("textured" = the brightness varies around the pixel).
  const onPiece = (p: number) => (cutout ? data[p * 4 + 3] > 160 : true);
  const textured = cutout ? new Uint8Array(total).fill(1) : textureMap(lab, width, height);

  // 1. Sample pixels of the piece, weighted towards the middle of the photo.
  const samples: number[] = [];
  const weights: number[] = [];
  const step = Math.max(1, Math.floor(Math.sqrt(total / 7000)));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const p = y * width + x;
      if (!onPiece(p) || !textured[p]) continue;
      const dx = (x / width - 0.5) * 2;
      const dy = (y / height - 0.5) * 2;
      samples.push(p);
      weights.push(Math.max(0.15, 1 - (dx * dx + dy * dy) * 0.6));
    }
  }
  if (samples.length < 50) return null;

  // k-means with 6 groups (starting points spread over the samples).
  const groups = 6;
  const centres = new Float32Array(groups * 3);
  for (let k = 0; k < groups; k++) {
    const p = samples[Math.floor(((k + 0.5) / groups) * samples.length)];
    centres.set(lab.subarray(p * 3, p * 3 + 3), k * 3);
  }
  const owner = new Int8Array(samples.length);
  for (let round = 0; round < 12; round++) {
    const sums = new Float64Array(groups * 4);
    for (let s = 0; s < samples.length; s++) {
      const i = samples[s] * 3;
      let best = 0;
      let bestDistance = Infinity;
      for (let k = 0; k < groups; k++) {
        const d = difference(lab, i, centres, k * 3);
        if (d < bestDistance) {
          bestDistance = d;
          best = k;
        }
      }
      owner[s] = best;
      sums[best * 4] += lab[i] * weights[s];
      sums[best * 4 + 1] += lab[i + 1] * weights[s];
      sums[best * 4 + 2] += lab[i + 2] * weights[s];
      sums[best * 4 + 3] += weights[s];
    }
    for (let k = 0; k < groups; k++) {
      const w = sums[k * 4 + 3];
      if (w > 0) centres.set([sums[k * 4] / w, sums[k * 4 + 1] / w, sums[k * 4 + 2] / w], k * 3);
    }
  }

  // 2. The main yarn = the biggest group (skin-coloured groups count much less).
  const size = new Float64Array(groups);
  for (let s = 0; s < samples.length; s++) size[owner[s]] += weights[s];
  let yarnGroup = 0;
  let bestScore = -1;
  for (let k = 0; k < groups; k++) {
    const skin = looksLikeSkin(centres[k * 3], centres[k * 3 + 1], centres[k * 3 + 2]);
    const score = size[k] * (skin ? 0.3 : 1);
    if (score > bestScore) {
      bestScore = score;
      yarnGroup = k;
    }
  }
  // How spread out the yarn's colours are decides how close a pixel must be.
  const spread: number[] = [];
  for (let s = 0; s < samples.length; s++) {
    if (owner[s] === yarnGroup) spread.push(difference(lab, samples[s] * 3, centres, yarnGroup * 3));
  }
  spread.sort((a, b) => a - b);
  const limit = Math.min(30, Math.max(12, (spread[Math.floor(spread.length * 0.9)] ?? 12) * 1.35));

  // 3. Every pixel of the piece close to the yarn colour.
  let mask = new Uint8Array(total);
  for (let p = 0; p < total; p++) {
    if (onPiece(p) && textured[p] && difference(lab, p * 3, centres, yarnGroup * 3) < limit) mask[p] = 1;
  }

  // 4. Fill the stitch shadows (close small gaps), then keep the main area(s) only.
  const grow = (from: Uint8Array, keepIf: 0 | 1) => {
    const out = new Uint8Array(total);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const p = y * width + x;
        let all = true;
        let any = false;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const nx = x + ox;
            const ny = y + oy;
            const v = nx >= 0 && ny >= 0 && nx < width && ny < height ? from[ny * width + nx] : 0;
            if (v) any = true;
            else all = false;
          }
        }
        out[p] = keepIf ? (any ? 1 : 0) : all ? 1 : 0;
      }
    }
    return out;
  };
  mask = grow(grow(grow(grow(grow(grow(mask, 1), 1), 1), 0), 0), 0); // close: grow 3×, shrink 3×
  for (let p = 0; p < total; p++) if (!onPiece(p)) mask[p] = 0;
  keepBigAreas(mask, width, height);

  // How light the yarn is.
  let light = 0;
  let count = 0;
  for (let p = 0; p < total; p++) {
    if (!mask[p]) continue;
    light += (0.2126 * data[p * 4] + 0.7152 * data[p * 4 + 1] + 0.0722 * data[p * 4 + 2]) / 255;
    count++;
  }
  if (count < total * 0.01) return null;

  // 5. The mask picture: white where the yarn is, with a soft edge.
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const picture = context.createImageData(width, height);
  for (let p = 0; p < total; p++) {
    picture.data[p * 4] = 255;
    picture.data[p * 4 + 1] = 255;
    picture.data[p * 4 + 2] = 255;
    picture.data[p * 4 + 3] = mask[p] ? 255 : 0;
  }
  context.putImageData(picture, 0, 0);
  const soft = document.createElement("canvas");
  soft.width = width;
  soft.height = height;
  const softContext = soft.getContext("2d");
  if (softContext && "filter" in softContext) {
    softContext.filter = "blur(0.8px)";
    softContext.drawImage(canvas, 0, 0);
  }
  return { mask: (softContext ? soft : canvas).toDataURL("image/png"), lightness: light / count };
}

/**
 * Which pixels have texture: the brightness (L) changes around them, measured
 * as the spread of brightness in a small square around each pixel.
 * Only for photos with a background; cut-outs are all piece anyway.
 */
function textureMap(lab: Float32Array, width: number, height: number) {
  // Sums and sums of squares of brightness, so any square's average is quick to get.
  const sum = new Float64Array((width + 1) * (height + 1));
  const squares = new Float64Array((width + 1) * (height + 1));
  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    let rowSquares = 0;
    for (let x = 0; x < width; x++) {
      const L = lab[(y * width + x) * 3];
      rowSum += L;
      rowSquares += L * L;
      const i = (y + 1) * (width + 1) + (x + 1);
      sum[i] = sum[i - width - 1] + rowSum;
      squares[i] = squares[i - width - 1] + rowSquares;
    }
  }
  const radius = 3;
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height, y + radius + 1);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width, x + radius + 1);
      const n = (x1 - x0) * (y1 - y0);
      const a = y0 * (width + 1);
      const b = y1 * (width + 1);
      const s = sum[b + x1] - sum[b + x0] - sum[a + x1] + sum[a + x0];
      const q = squares[b + x1] - squares[b + x0] - squares[a + x1] + squares[a + x0];
      const variance = q / n - (s / n) * (s / n);
      out[y * width + x] = variance > 2.2 * 2.2 ? 1 : 0;
    }
  }
  return out;
}

/** Keeps the biggest yarn area, and any other area at least 6% of its size (like a strap). */
function keepBigAreas(mask: Uint8Array, width: number, height: number) {
  const label = new Int32Array(mask.length).fill(-1);
  const sizes: number[] = [];
  const stack: number[] = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || label[start] !== -1) continue;
    const id = sizes.length;
    let count = 0;
    label[start] = id;
    stack.push(start);
    while (stack.length) {
      const p = stack.pop() as number;
      count++;
      const x = p % width;
      const y = (p - x) / width;
      if (x > 0 && mask[p - 1] && label[p - 1] === -1) (label[p - 1] = id), stack.push(p - 1);
      if (x < width - 1 && mask[p + 1] && label[p + 1] === -1) (label[p + 1] = id), stack.push(p + 1);
      if (y > 0 && mask[p - width] && label[p - width] === -1) (label[p - width] = id), stack.push(p - width);
      if (y < height - 1 && mask[p + width] && label[p + width] === -1) (label[p + width] = id), stack.push(p + width);
    }
    sizes.push(count);
  }
  const biggest = Math.max(0, ...sizes);
  for (let p = 0; p < mask.length; p++) if (mask[p] && sizes[label[p]] < biggest * 0.06) mask[p] = 0;
}

function readShape(image: HTMLImageElement): PhotoShape {
  const pixels = readPixels(image);
  if (!pixels) return DEFAULT_SHAPE;
  const { data, width, height } = pixels;

  // 1. Is it a cut-out? (more than 10% see-through pixels)
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 20) clear++;
  const cutout = clear / (width * height) > 0.1;
  const isPiecePixel = cutout ? (i: number) => data[i + 3] > 160 : backgroundTest(pixels);

  // 2. Where the photo sits in the preview square.
  let frameX = 0;
  let frameY = 0;
  let frameW = 1;
  let frameH = 1;
  if (!cutout) ({ x: frameX, y: frameY, width: frameW, height: frameH } = FRAME);
  const scale = (cutout ? Math.min : Math.max)(frameW / width, frameH / height);
  const drawnX = frameX + (frameW - width * scale) / 2;
  const drawnY = frameY + (frameH - height * scale) / 2;

  // 3. The outline grid: is the middle of each cell on the piece?
  const size = OUTLINE_GRID;
  const cells = new Uint8Array(size * size);
  let total = 0;
  let count = 0;
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const u = (col + 0.5) / size;
      const v = (row + 0.5) / size;
      if (u < frameX || u > frameX + frameW || v < frameY || v > frameY + frameH) continue;
      const px = Math.floor((u - drawnX) / scale);
      const py = Math.floor((v - drawnY) / scale);
      if (px < 0 || py < 0 || px >= width || py >= height) continue;
      const i = (py * width + px) * 4;
      if (!isPiecePixel(i)) continue;
      cells[row * size + col] = 1;
      total += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      count++;
    }
  }
  if (count < 6) return { ...DEFAULT_SHAPE, cutout };
  const yarn = findYarn(image, cutout);
  keepBiggestBlob(cells, size);

  let left = size;
  let top = size;
  let right = 0;
  let bottom = 0;
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) continue;
    const x = i % size;
    const y = Math.floor(i / size);
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x + 1);
    bottom = Math.max(bottom, y + 1);
  }

  return {
    cutout,
    // How light the yarn itself is (not the skin or background), to recolour it well.
    lightness: Math.min(0.95, Math.max(0.08, yarn?.lightness ?? total / count)),
    yarnMask: yarn?.mask ?? null,
    area: [left / size, top / size, right / size, bottom / size],
    outline: {
      cells,
      depth: depthOf(cells, size),
      width: (right - left) / size,
      height: (bottom - top) / size,
    },
  };
}

/** How to customize a photo (see the top of this file). */
export function usePhotoShape(src: string) {
  const [shape, setShape] = useState<{ src: string; value: PhotoShape }>(() => ({
    src,
    value: cache.get(src) ?? DEFAULT_SHAPE,
  }));

  useEffect(() => {
    if (!src || cache.has(src)) return;
    let ignore = false;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      let value = DEFAULT_SHAPE;
      try {
        value = readShape(image);
      } catch {
        /* A photo from another site may not be readable; use the defaults. */
      }
      cache.set(src, value);
      if (!ignore) setShape({ src, value });
    };
    image.src = src;
    return () => {
      ignore = true;
    };
  }, [src]);

  return shape.src === src ? shape.value : (cache.get(src) ?? DEFAULT_SHAPE);
}
