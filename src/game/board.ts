import { PlayerColor } from './types';

export interface GridCoord {
  row: number; // 0..14
  col: number; // 0..14
}

export const PLAYER_ORDER: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const PLAYER_LABELS: Record<PlayerColor, string> = {
  red: 'Crimson',
  green: 'Emerald',
  yellow: 'Gold',
  blue: 'Sapphire',
};

export const START_OFFSET: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

/**
 * Exact 52-cell outer clockwise Ludo track on a 15x15 grid.
 * Index 0 = Red Start (6, 1)
 * Index 13 = Green Start (1, 8)
 * Index 26 = Yellow Start (8, 13)
 * Index 39 = Blue Start (13, 6)
 */
export const MAIN_TRACK: GridCoord[] = [
  // 0..4: Red arm top row (left -> right)
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  // 5..10: Top arm left col (bottom -> top)
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 }, // 8: Star Safe
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  // 11..12: Top bridge
  { row: 0, col: 7 },
  { row: 0, col: 8 },
  // 13..17: Top arm right col (top -> bottom)
  { row: 1, col: 8 }, // 13: Green Start (Safe)
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  // 18..23: Right arm top row (left -> right)
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 }, // 21: Star Safe
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  // 24..25: Right bridge
  { row: 7, col: 14 },
  { row: 8, col: 14 },
  // 26..30: Right arm bottom row (right -> left)
  { row: 8, col: 13 }, // 26: Yellow Start (Safe)
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  // 31..36: Bottom arm right col (top -> bottom)
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 }, // 34: Star Safe
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  // 37..38: Bottom bridge
  { row: 14, col: 7 },
  { row: 14, col: 6 },
  // 39..43: Bottom arm left col (bottom -> top)
  { row: 13, col: 6 }, // 39: Blue Start (Safe)
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  // 44..49: Left arm bottom row (right -> left)
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 }, // 47: Star Safe
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  // 50..51: Left bridge
  { row: 7, col: 0 },
  { row: 6, col: 0 },
];

export const START_TRACK_INDICES = new Set<number>([0, 13, 26, 39]);
export const STAR_TRACK_INDICES = new Set<number>([8, 21, 34, 47]);
export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);

/**
 * 5-cell colored home stretch for each player (steps 51..55)
 */
export const HOME_COLUMNS: Record<PlayerColor, GridCoord[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
  blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],
};

/**
 * Fractional 15x15 coordinates for the 4 token slots inside each 6x6 corner yard.
 * Using fractional coordinates allows smooth absolute positioning on the 15x15 board.
 */
export const YARD_COORDS: Record<PlayerColor, GridCoord[]> = {
  red: [
    { row: 1.75, col: 1.75 },
    { row: 1.75, col: 3.25 },
    { row: 3.25, col: 1.75 },
    { row: 3.25, col: 3.25 },
  ],
  green: [
    { row: 1.75, col: 10.75 },
    { row: 1.75, col: 12.25 },
    { row: 3.25, col: 10.75 },
    { row: 3.25, col: 12.25 },
  ],
  yellow: [
    { row: 10.75, col: 10.75 },
    { row: 10.75, col: 12.25 },
    { row: 12.25, col: 10.75 },
    { row: 12.25, col: 12.25 },
  ],
  blue: [
    { row: 10.75, col: 1.75 },
    { row: 10.75, col: 3.25 },
    { row: 12.25, col: 1.75 },
    { row: 12.25, col: 3.25 },
  ],
};

/**
 * Center 3x3 Home Triangle resting coordinates (step === 56) inside each player's triangle.
 */
export const HOME_TRIANGLE_COORDS: Record<PlayerColor, GridCoord> = {
  red: { row: 7, col: 6.25 },
  green: { row: 6.25, col: 7 },
  yellow: { row: 7, col: 7.75 },
  blue: { row: 7.75, col: 7 },
};

/**
 * Convert (color, step) into global 0..51 track index if on main track, else null.
 */
export function getTrackIndex(color: PlayerColor, step: number): number | null {
  if (step < 0 || step > 50) return null;
  return (START_OFFSET[color] + step) % 52;
}

export function isSafeTrackIndex(trackIndex: number | null): boolean {
  if (trackIndex === null) return false;
  return SAFE_TRACK_INDICES.has(trackIndex);
}

/**
 * Returns the 15x15 grid center coordinate (where cell (r,c) has center at r, c)
 * for any token state.
 */
export function getTokenCoord(
  color: PlayerColor,
  tokenIndex: number,
  step: number
): GridCoord {
  if (step === -1) {
    return YARD_COORDS[color][tokenIndex];
  }
  if (step >= 0 && step <= 50) {
    const trackIdx = getTrackIndex(color, step)!;
    return MAIN_TRACK[trackIdx];
  }
  if (step >= 51 && step <= 55) {
    return HOME_COLUMNS[color][step - 51];
  }
  return HOME_TRIANGLE_COORDS[color];
}

/**
 * Returns every intermediate coordinate for step-by-step hopping animation.
 */
export function getHopSequence(
  color: PlayerColor,
  tokenIndex: number,
  fromStep: number,
  toStep: number
): GridCoord[] {
  if (fromStep === -1 && toStep === 0) {
    return [getTokenCoord(color, tokenIndex, 0)];
  }
  const coords: GridCoord[] = [];
  for (let s = fromStep + 1; s <= toStep; s++) {
    coords.push(getTokenCoord(color, tokenIndex, s));
  }
  return coords;
}

export function coordKey(color: PlayerColor, step: number): string {
  if (step === -1) return `yard-${color}`;
  if (step >= 0 && step <= 50) {
    return `track-${getTrackIndex(color, step)}`;
  }
  if (step >= 51 && step <= 55) {
    return `homecol-${color}-${step}`;
  }
  return `goal-${color}`;
}
