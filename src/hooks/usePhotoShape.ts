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
};

// Used until the photo is read, and for photos that can't be read.
const DEFAULT_SHAPE: PhotoShape = { cutout: false, lightness: 0.5, area: [0.28, 0.4, 0.72, 0.76], outline: null };

const SAMPLE = 160; // the photo is read at this small size (fast)
const cache = new Map<string, PhotoShape>();

type Pixels = { data: Uint8ClampedArray; width: number; height: number };

function readPixels(image: HTMLImageElement): Pixels | null {
  const scale = SAMPLE / Math.max(image.naturalWidth, image.naturalHeight);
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
    lightness: Math.min(0.95, Math.max(0.08, total / count)),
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
