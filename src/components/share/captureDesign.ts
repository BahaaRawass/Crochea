import { createElement, type JSX } from "react";
import { ELEMENT_SCALE, placeElements } from "../elementPlacement";
import { Bow, Flower, Goose, Heart, Star, YarnTexture } from "../ElementDecorations";

/*
 * Turns a "Build Your Own Crochet" preview into a picture (WebP, or PNG on
 * browsers without WebP), the same way the page draws it:
 *  1. the photo, turned grey and made lighter/darker for the chosen colour,
 *  2. the colour painted on top with the "color" blend (cut-outs: only on the piece),
 *  3. the crochet patches (geese, bows…) on their spots.
 */

export type DesignToCapture = {
  image: string;
  /** Photos that fill a rounded white frame (instead of a cut-out). */
  fillsFrame: boolean;
  /** Colour to paint the piece with (CSS colour), or nothing to keep the photo's colour. */
  colorValue?: string;
  brightness: number;
  elements: string[];
  area: [number, number, number, number];
};

const SIZE = 720;
// The framed photo of the preview is 80px wider than its 320px square, 10px lower and 0.8 as tall.
const FRAME = { x: -40 / 320, y: 10 / 320, width: 400 / 320, height: 0.8, radius: 30 / 320 };

const SHAPES: Record<string, () => JSX.Element> = { Geese: Goose, Bows: Bow, Flowers: Flower, Hearts: Heart, Stars: Star };

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

/** Rectangle of an image drawn with object-fit contain / cover inside a box. */
function fit(image: HTMLImageElement, box: { x: number; y: number; w: number; h: number }, mode: "contain" | "cover") {
  const scale = (mode === "contain" ? Math.min : Math.max)(box.w / image.naturalWidth, box.h / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

function canvas(width: number, height: number) {
  const element = document.createElement("canvas");
  element.width = Math.round(width);
  element.height = Math.round(height);
  const context = element.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  return { element, context };
}

/** Grey + brighter/darker, like CSS `grayscale(1) brightness(b)`. */
function greyAndBrighten(context: CanvasRenderingContext2D, width: number, height: number, brightness: number) {
  const pixels = context.getImageData(0, 0, width, height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const grey = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) * brightness;
    const value = grey > 255 ? 255 : grey;
    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
  }
  context.putImageData(pixels, 0, 0);
}

async function patchImages(names: string[]) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const defs = renderToStaticMarkup(createElement(YarnTexture)).match(/<defs>[\s\S]*<\/defs>/)?.[0] ?? "";
  const images: Record<string, HTMLImageElement> = {};
  for (const name of new Set(names)) {
    const Shape = SHAPES[name];
    if (!Shape) continue;
    const markup = renderToStaticMarkup(createElement(Shape))
      .replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"`)
      .replace(/(<svg[^>]*>)/, `$1${defs}`);
    images[name] = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`);
  }
  return images;
}

export async function captureDesign(design: DesignToCapture): Promise<Blob> {
  const photo = await loadImage(design.image);
  const offsetX = design.fillsFrame ? -FRAME.x * SIZE : 0;
  const width = design.fillsFrame ? FRAME.width * SIZE : SIZE;
  const height = SIZE;
  const area = design.fillsFrame
    ? { x: 0, y: FRAME.y * SIZE, w: width, h: FRAME.height * SIZE }
    : { x: 0, y: 0, w: SIZE, h: SIZE };
  const placed = fit(photo, area, design.fillsFrame ? "cover" : "contain");

  // 1. The photo (clipped to the rounded frame when it has one).
  const base = canvas(width, height);
  if (design.fillsFrame) {
    base.context.beginPath();
    base.context.roundRect(area.x, area.y, area.w, area.h, FRAME.radius * SIZE);
    base.context.clip();
  }
  base.context.drawImage(photo, placed.x, placed.y, placed.w, placed.h);

  // 2. The new colour.
  if (design.colorValue) {
    greyAndBrighten(base.context, base.element.width, base.element.height, design.brightness);
    const tint = canvas(width, height);
    tint.context.fillStyle = design.colorValue;
    if (design.fillsFrame) {
      tint.context.beginPath();
      tint.context.roundRect(area.x, area.y, area.w, area.h, FRAME.radius * SIZE);
      tint.context.fill();
    } else {
      tint.context.fillRect(0, 0, width, height);
      tint.context.globalCompositeOperation = "destination-in";
      tint.context.drawImage(photo, placed.x, placed.y, placed.w, placed.h);
    }
    base.context.globalCompositeOperation = "color";
    base.context.drawImage(tint.element, 0, 0);
    base.context.globalCompositeOperation = "source-over";
  }

  // 3. The patches, tilted a little like in the preview.
  const spots = placeElements(design.elements, design.area);
  if (spots.length) {
    const patches = await patchImages(spots.map((spot) => spot.name));
    const result = canvas(width, height);
    result.context.drawImage(base.element, 0, 0);
    const patchSize = SIZE * ELEMENT_SCALE;
    for (const spot of spots) {
      const patch = patches[spot.name];
      if (!patch) continue;
      result.context.save();
      result.context.translate(offsetX + spot.x * SIZE, spot.y * SIZE);
      result.context.rotate((spot.rotate * Math.PI) / 180);
      result.context.shadowColor = "rgb(90 40 50 / 28%)";
      result.context.shadowBlur = 8;
      result.context.shadowOffsetY = 3;
      result.context.drawImage(patch, -patchSize / 2, -patchSize / 2, patchSize, patchSize);
      result.context.restore();
    }
    return toBlob(result.element);
  }
  return toBlob(base.element);
}

function toBlob(element: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    element.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not make the picture"))), "image/webp", 0.9);
  });
}
