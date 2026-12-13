import { createElement, type JSX } from "react";
import { placeElements } from "../elementPlacement";
import type { PieceOutline } from "../../hooks/usePhotoShape";
import { Bow, Flower, Goose, Heart, Star, YarnTexture } from "../ElementDecorations";
import { yarnLook, yarnTextures } from "../yarnLooks";

/*
 * Turns a "Build Your Own Crochet" preview into a picture (WebP, or PNG on
 * browsers without WebP), the same way the page draws it:
 *  1. the photo, turned grey and made lighter/darker for the chosen colour,
 *  2. the colour painted on top with the "color" blend (cut-outs: only on the piece),
 *  3. the look of the chosen yarn (filter, texture, shine, flecks),
 *  4. the crochet patches (geese, bows…) on their spots.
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
  /** The piece's outline (from its photo), so the patches sit on the piece like in the preview. */
  outline?: PieceOutline | null;
  /** Where the main yarn is in the photo (a picture the same size as it), if known. */
  yarnMask?: string | null;
  /** The chosen yarn (changes the look: shine, fuzz, texture…). */
  yarn?: string;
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
  const look = yarnLook(design.yarn ?? "cotton");
  // The yarn's filter (not every browser can filter a canvas; then it is skipped).
  const yarnFilter = look.filter.replace(/blur\([^)]*\)/g, "").trim();
  if (yarnFilter && "filter" in base.context) base.context.filter = yarnFilter;
  base.context.drawImage(photo, placed.x, placed.y, placed.w, placed.h);
  if ("filter" in base.context) base.context.filter = "none";

  // Where the yarn is: the yarn mask, placed exactly like the photo.
  // (Without one, the whole piece is used, as before.)
  const yarnMask = design.yarnMask ? await loadImage(design.yarnMask) : null;
  const keepOnlyYarn = (layer: { context: CanvasRenderingContext2D }) => {
    layer.context.globalCompositeOperation = "destination-in";
    if (yarnMask) layer.context.drawImage(yarnMask, placed.x, placed.y, placed.w, placed.h);
    else if (!design.fillsFrame) layer.context.drawImage(photo, placed.x, placed.y, placed.w, placed.h);
    else layer.context.drawImage(base.element, 0, 0);
    layer.context.globalCompositeOperation = "source-over";
  };

  // 2. The new colour, only on the yarn: a grey, lighter/darker copy of the
  //    photo is coloured, cut to the yarn, and laid over the real photo.
  if (design.colorValue) {
    const recoloured = canvas(width, height);
    recoloured.context.drawImage(base.element, 0, 0);
    greyAndBrighten(recoloured.context, width, height, design.brightness);
    const tint = canvas(width, height);
    tint.context.fillStyle = design.colorValue;
    tint.context.fillRect(0, 0, width, height);
    keepOnlyYarn(tint);
    recoloured.context.globalCompositeOperation = "color";
    recoloured.context.drawImage(tint.element, 0, 0);
    recoloured.context.globalCompositeOperation = "source-over";
    keepOnlyYarn(recoloured);
    base.context.drawImage(recoloured.element, 0, 0);
  }

  // 3. The yarn: texture, shine and coloured flecks, only on the yarn.
  await paintYarn(base, look, keepOnlyYarn);

  // 4. The patches, tilted a little like in the preview.
  const spots = placeElements(design.elements, design.area, design.outline);
  if (spots.length) {
    const patches = await patchImages(spots.map((spot) => spot.name));
    const result = canvas(width, height);
    result.context.drawImage(base.element, 0, 0);
    for (const spot of spots) {
      const patchSize = SIZE * spot.size;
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

/** Paints the yarn's texture, shine and flecks onto the picture (only on the piece). */
async function paintYarn(
  base: { element: HTMLCanvasElement; context: CanvasRenderingContext2D },
  look: ReturnType<typeof yarnLook>,
  keepOnlyYarn: (layer: { context: CanvasRenderingContext2D }) => void,
) {
  const width = base.element.width;
  const height = base.element.height;
  const layer = canvas(width, height);
  const textureUrl = (css: string) => css.slice(5, -2); // url("…") -> …

  const texture = await loadImage(textureUrl(yarnTextures[look.texture]));
  layer.context.globalAlpha = look.texture === "fine" ? 0.18 : 0.3 + look.fuzz * 0.2;
  layer.context.fillStyle = layer.context.createPattern(texture, "repeat") ?? "transparent";
  layer.context.fillRect(0, 0, width, height);
  layer.context.globalAlpha = 1;

  if (look.sheen > 0) {
    const shine = layer.context.createLinearGradient(width * 0.1, 0, width * 0.9, height);
    shine.addColorStop(0.3, "rgb(255 255 255 / 0%)");
    shine.addColorStop(0.47, `rgb(255 255 255 / ${Math.round(look.sheen * 70)}%)`);
    shine.addColorStop(0.62, "rgb(255 255 255 / 0%)");
    layer.context.fillStyle = shine;
    layer.context.fillRect(0, 0, width, height);
  }
  if (look.speckle) {
    const flecks = await loadImage(textureUrl(yarnTextures.speckle));
    layer.context.globalAlpha = 0.5;
    layer.context.fillStyle = layer.context.createPattern(flecks, "repeat") ?? "transparent";
    layer.context.fillRect(0, 0, width, height);
    layer.context.globalAlpha = 1;
  }

  // Keep the layer only where the yarn is.
  keepOnlyYarn(layer);

  base.context.globalCompositeOperation = "soft-light";
  base.context.drawImage(layer.element, 0, 0);
  base.context.globalCompositeOperation = "source-over";
}

function toBlob(element: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    element.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not make the picture"))), "image/webp", 0.9);
  });
}
