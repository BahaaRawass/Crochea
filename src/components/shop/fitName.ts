/** Space kept between a name and the card's sides. */
export const NAME_MARGIN = 16;

/**
 * The design's font size, made smaller for long names so the whole name
 * stays inside the card (about 0.58 of the size per letter for this font).
 */
export function fitName(text: string, size: number, cardWidth: number) {
  const room = cardWidth - NAME_MARGIN * 2;
  return Math.min(size, room / (text.length * 0.58));
}
