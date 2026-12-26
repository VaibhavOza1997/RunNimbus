// Star text for the game layer (openspec/changes/game-slice, D31). Shown with an aria-label such as
// "2 of 3 stars", because screen readers read "★" as "black star".
import type { Stars } from '@/core/progress/progress';

/** "★★☆" for 2 of 3 stars. */
export function starText(stars: Stars): string {
  return '★'.repeat(stars) + '☆'.repeat(3 - stars);
}

export const starLabel = (stars: Stars) => `${stars} of 3 stars`;
