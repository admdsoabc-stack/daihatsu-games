export const BOARD_SIZE = 100
export const GRID_COLS = 10
export const GRID_ROWS = 10

export function cellToRowCol(n: number): { row: number; col: number } {
  const idx = n - 1
  const rowFromBottom = Math.floor(idx / GRID_COLS)
  const colInRow = idx % GRID_COLS
  const col = rowFromBottom % 2 === 0 ? colInRow : GRID_COLS - 1 - colInRow
  const row = GRID_ROWS - 1 - rowFromBottom
  return { row, col }
}

export function rowColToCell(row: number, col: number): number {
  const rowFromBottom = GRID_ROWS - 1 - row
  const colInRow = rowFromBottom % 2 === 0 ? col : GRID_COLS - 1 - col
  return rowFromBottom * GRID_COLS + colInRow + 1
}
