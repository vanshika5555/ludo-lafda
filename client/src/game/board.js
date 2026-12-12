// Board geometry for a 15 x 15 Ludo grid. Every position is [row, col].

export const COLORS = ['red', 'green', 'yellow', 'blue'];

export const COLOR_HEX = {
  red: '#e63946',
  green: '#2a9d4b',
  yellow: '#f4b400',
  blue: '#1e6fd9',
};

// The shared 52-cell track, clockwise, starting at red's start square.
export const TRACK = [
  [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7],
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7],
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
  [6, 0],
];

// Where each colour joins the track.
export const START_INDEX = { red: 0, green: 13, yellow: 26, blue: 39 };

// Safe squares: the four start squares + the four stars. No captures here.
export const SAFE_INDEXES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_INDEXES = new Set([8, 21, 34, 47]);

// Each colour's coloured home column (5 cells leading to the centre).
export const HOME_COLUMN = {
  red: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
  green: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
  yellow: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
  blue: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
};

// Where finished tokens sit inside the centre triangle.
export const HOME_SPOT = {
  red: [7, 6.25],
  green: [6.25, 7],
  yellow: [7, 7.75],
  blue: [7.75, 7],
};

// Base corners (top-left cell of each 6 x 6 yard) and the 4 slots inside.
export const BASE_ORIGIN = { red: [0, 0], green: [0, 9], yellow: [9, 9], blue: [9, 0] };
const SLOTS = [[1.75, 1.75], [1.75, 3.25], [3.25, 1.75], [3.25, 3.25]];
export const baseSlot = (color, i) => {
  const [r, c] = BASE_ORIGIN[color];
  return [r + SLOTS[i][0], c + SLOTS[i][1]];
};

// Token progress: -1 = in base, 0..50 = on the track, 51..55 = home column, 56 = home.
export const LAST_TRACK = 50;
export const FINISH = 56;

export const trackIndex = (color, progress) => (START_INDEX[color] + progress) % 52;

// Grid position of a token (fractional rows/cols are allowed for base and home).
export function tokenCell(color, progress, slot) {
  if (progress < 0) return baseSlot(color, slot);
  if (progress <= LAST_TRACK) return TRACK[trackIndex(color, progress)];
  if (progress < FINISH) return HOME_COLUMN[color][progress - LAST_TRACK - 1];
  return HOME_SPOT[color];
}

// Lookup tables used to paint the board.
export const CELL_TYPE = (() => {
  const map = {};
  TRACK.forEach(([r, c], i) => {
    map[`${r},${c}`] = { kind: 'track', index: i };
  });
  for (const color of COLORS) {
    HOME_COLUMN[color].forEach(([r, c]) => (map[`${r},${c}`] = { kind: 'column', color }));
    const [r, c] = TRACK[START_INDEX[color]];
    map[`${r},${c}`] = { kind: 'start', color, index: START_INDEX[color] };
  }
  return map;
})();
