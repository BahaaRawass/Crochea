/*
 * Geometry of one product card, in design pixels of the Figma frame.
 * The card box is placed on the page; every other part is placed inside the
 * card (card-local coordinates, before the card's own rotation).
 */

/** [x, y, rotation°, width, height, radius, background] */
export type CardBox = [number, number, number, number, number, number, string];

/** [x, y, rotation°, width, height, radius, background | null] */
export type PhotoBox = [number, number, number, number, number, number, string | null];

/**
 * [x, y, rotation°, width, height,          outer white circle
 *  dotX, dotY, dotWidth, dotHeight,         pink dot
 *  signX, signY, signFontSize]              "+" text
 */
export type PlusBox = [
  number, number, number, number, number,
  number, number, number, number,
  number, number, number,
];

/** [x, y, rotation°, width, height] */
export type HeartBox = [number, number, number, number, number];

/** [x, y, rotation°, font size, colour] — top-left of the text */
export type TextBox = [number, number, number, number, string];

/** [x, y, rotation°, width, height, radius, line width] — pink outline drawn inside the box */
export type StrokeBox = [number, number, number, number, number, number, number];

export type CardSlot = {
  card: CardBox;
  inner: CardBox | null;
  photo: PhotoBox;
  plus: PlusBox;
  heart: HeartBox | null;
  name: TextBox;
  price: TextBox;
  stroke: StrokeBox | null;
};

export type ShopViewSlots = {
  featured?: CardSlot[];
  grid: CardSlot[];
  similar?: CardSlot[];
  arrivals: CardSlot[];
};
