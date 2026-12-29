import { LevelConfig, CellState } from './types';

// Seeded random number generator
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

export function generateBoard(config: LevelConfig): CellState[][] {
  const rng = seededRandom(config.seed * 12345);
  const board: CellState[][] = [];

  for (let r = 0; r < config.rows; r++) {
    const row: CellState[] = [];
    for (let c = 0; c < config.cols; c++) {
      row.push({
        row: r,
        col: c,
        colorIndex: Math.floor(rng() * config.numColors),
      });
    }
    board.push(row);
  }

  return board;
}

export function clickCell(
  board: CellState[][],
  row: number,
  col: number,
  numColors: number
): CellState[][] {
  const newBoard = board.map(r => r.map(c => ({ ...c })));
  const rows = board.length;
  const cols = board[0].length;

  // Directions: up, down, left, right (neighbors only, not the cell itself)
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [dr, dc] of directions) {
    const nr = row + dr;
    const nc = col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      newBoard[nr][nc].colorIndex = (newBoard[nr][nc].colorIndex + 1) % numColors;
    }
  }

  return newBoard;
}

export function isBoardMonochromatic(board: CellState[][]): boolean {
  if (board.length === 0 || board[0].length === 0) return true;
  const targetColor = board[0][0].colorIndex;
  for (const row of board) {
    for (const cell of row) {
      if (cell.colorIndex !== targetColor) return false;
    }
  }
  return true;
}

export function getMonochromaticColor(board: CellState[][]): number {
  if (board.length === 0 || board[0].length === 0) return 0;
  return board[0][0].colorIndex;
}
