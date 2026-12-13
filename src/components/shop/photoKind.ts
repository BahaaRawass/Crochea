/*
 * Tells cut-out pictures (transparent background, like a bag on its own)
 * from full photos (a scene with a background).
 *
 * Cut-outs keep the place the design gives them, on top of the card's
 * coloured frame. Full photos fill the whole frame instead, so they never
 * show an empty strip around them or get cut at one side.
 */
const kinds = new Map<string, boolean>();

/** The answer for a picture that was already checked, or undefined. */
export function knownCutout(src: string) {
  return kinds.get(src);
}

/** Looks at the edges of a loaded picture: see-through edges mean a cut-out. */
export function checkCutout(img: HTMLImageElement) {
  const src = img.currentSrc || img.src;
  const known = kinds.get(src);
  if (known !== undefined) return known;
  let cutout = false;
  try {
    const size = 24;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (context) {
      context.drawImage(img, 0, 0, size, size);
      const { data } = context.getImageData(0, 0, size, size);
      let clear = 0;
      let edge = 0;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (x > 0 && y > 0 && x < size - 1 && y < size - 1) continue;
          edge++;
          if (data[(y * size + x) * 4 + 3] < 200) clear++;
        }
      }
      cutout = clear / edge > 0.15;
    }
  } catch {
    // A picture from another site cannot be read; treat it as a full photo.
  }
  kinds.set(src, cutout);
  return cutout;
}
