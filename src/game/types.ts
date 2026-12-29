export interface LevelConfig {
  id: string;
  name: string;
  rows: number;
  cols: number;
  numColors: number;
  seed: number;
}

export interface GameResult {
  id?: number;
  levelId: string;
  moves: number;
  timeSeconds: number;
  completedAt: string;
}

export interface CellState {
  row: number;
  col: number;
  colorIndex: number;
}

export const LEVELS: LevelConfig[] = [
  { id: '0', name: 'Уровень 0', rows: 1, cols: 4, numColors: 2, seed: 1 },
  { id: '1', name: 'Уровень 1', rows: 2, cols: 3, numColors: 2, seed: 2 },
  { id: '2', name: 'Уровень 2', rows: 2, cols: 4, numColors: 3, seed: 3 },
  { id: '3', name: 'Уровень 3', rows: 3, cols: 4, numColors: 3, seed: 4 },
  { id: '4.1', name: 'Уровень 4.1', rows: 4, cols: 4, numColors: 4, seed: 5 },
  { id: '4.2', name: 'Уровень 4.2', rows: 4, cols: 4, numColors: 4, seed: 6 },
  { id: '4.3', name: 'Уровень 4.3', rows: 4, cols: 4, numColors: 4, seed: 7 },
  { id: '4.4', name: 'Уровень 4.4', rows: 4, cols: 4, numColors: 4, seed: 8 },
];

export const COLOR_PALETTES: string[][] = [
  // 2 colors
  ['#FF6B6B', '#4ECDC4'],
  // 3 colors
  ['#FF6B6B', '#4ECDC4', '#FFE66D'],
  // 4 colors
  ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A78BFA'],
];

export function getColors(numColors: number): string[] {
  if (numColors === 2) return COLOR_PALETTES[0];
  if (numColors === 3) return COLOR_PALETTES[1];
  return COLOR_PALETTES[2];
}
