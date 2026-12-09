/*
 * How each type of yarn changes the look of a piece in the customization
 * preview (and in the picture made for the cart / Library).
 *
 *  filter  - CSS filter on the photo (brighter, softer, more contrast…)
 *  sheen   - how shiny it is: a band of light across the piece (0 = none)
 *  fuzz    - how fuzzy it is: a soft halo and fluffy texture (0 = none)
 *  texture - the surface: "fine" stitches, "fluffy" fibres or "velvet"
 *  speckle - flecks of other colours (mixed yarn)
 */

export type YarnLook = {
  description: string;
  filter: string;
  sheen: number;
  fuzz: number;
  texture: "fine" | "fluffy" | "velvet";
  speckle: boolean;
};

export const yarnLooks: Record<string, YarnLook> = {
  cotton: {
    description: "Smooth and matte, crisp stitches",
    filter: "contrast(1.06)",
    sheen: 0,
    fuzz: 0,
    texture: "fine",
    speckle: false,
  },
  acrylic: {
    description: "Bright colours with a soft shine",
    filter: "saturate(1.35) contrast(1.08)",
    sheen: 0.35,
    fuzz: 0,
    texture: "fine",
    speckle: false,
  },
  "milk cotton": {
    description: "Soft pastel look, extra matte",
    filter: "brightness(1.1) contrast(0.82) saturate(0.7)",
    sheen: 0,
    fuzz: 0.25,
    texture: "fine",
    speckle: false,
  },
  bamboo: {
    description: "Silky and shiny, drapes nicely",
    filter: "contrast(1.12) saturate(1.15)",
    sheen: 0.7,
    fuzz: 0,
    texture: "fine",
    speckle: false,
  },
  wool: {
    description: "Warm and fuzzy",
    filter: "contrast(0.9) saturate(0.9)",
    sheen: 0,
    fuzz: 1,
    texture: "fluffy",
    speckle: false,
  },
  chenille: {
    description: "Plush and velvety",
    filter: "saturate(1.25) brightness(0.92) contrast(1.05) blur(0.6px)",
    sheen: 0.25,
    fuzz: 0.4,
    texture: "velvet",
    speckle: false,
  },
  merino: {
    description: "Fine, soft and light",
    filter: "brightness(1.04) contrast(0.94)",
    sheen: 0.1,
    fuzz: 0.55,
    texture: "fluffy",
    speckle: false,
  },
  "mixed yarn": {
    description: "Several colours twisted together",
    filter: "saturate(1.1)",
    sheen: 0,
    fuzz: 0.2,
    texture: "fine",
    speckle: true,
  },
};

export const defaultYarnLook = yarnLooks.cotton;

/** The look of a yarn by its name (cotton if unknown). */
export function yarnLook(name: string): YarnLook {
  return yarnLooks[name] ?? defaultYarnLook;
}

// Textures, drawn with SVG noise (no image files needed).
const svg = (body: string) =>
  `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">${body}</svg>`,
  )}")`;

/** Grey noise used for the yarn surface. */
export const yarnTextures = {
  fine: svg(
    `<filter id="t"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="3"/><feColorMatrix type="saturate" values="0"/></filter><rect width="240" height="240" filter="url(#t)"/>`,
  ),
  fluffy: svg(
    `<filter id="t"><feTurbulence type="fractalNoise" baseFrequency="0.45 0.9" numOctaves="4" seed="8"/><feColorMatrix type="saturate" values="0"/></filter><rect width="240" height="240" filter="url(#t)"/>`,
  ),
  velvet: svg(
    `<filter id="t"><feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="3" seed="5"/><feColorMatrix type="saturate" values="0"/></filter><rect width="240" height="240" filter="url(#t)"/>`,
  ),
  /** Coloured flecks for mixed yarn. */
  speckle: svg(
    `<filter id="t"><feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="1" seed="11"/><feColorMatrix type="matrix" values="3 -1 -1 0 0  -1 3 -1 0 0  -1 -1 3 0 0  0 0 0 1.6 -0.3"/><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 0 0 0 0.9 0.9"/></feComponentTransfer></filter><rect width="240" height="240" fill="white" filter="url(#t)"/>`,
  ),
};
