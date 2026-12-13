import type { CardSlot } from "./types";

/** Products added by each "Load more" click. */
export const MORE_STEP = 8;

/** Distance between two rows of the designed grid, in design pixels. */
const ROW_PITCH = 427;

/** Room kept under the grid for the "Load more" button. */
export const BUTTON_SPACE = 110;

/** Where the "Load more" button sits when the grid has its two designed rows. */
export const BUTTON_TOP = 2322;

/**
 * Slot of the n-th card (0-based) past the designed 8: rows repeat the
 * designed two rows, so the cards keep their tilts and sizes.
 */
export function moreSlot(grid: CardSlot[], extraIndex: number): CardSlot {
  const index = grid.length + extraIndex;
  const row = Math.floor(index / 4);
  const column = index % 4;
  const base = grid[(row % 2) * 4 + column] ?? grid[column];
  const [x, y, ...rest] = base.card;
  return { ...base, card: [x, y + Math.floor(row / 2) * 2 * ROW_PITCH, ...rest] };
}

/** Extra page height taken by rows past the designed two. */
export function extraRowsHeight(cardCount: number) {
  return Math.max(0, Math.ceil(cardCount / 4) - 2) * ROW_PITCH;
}
