export type Snake = { head: number; tail: number }
export type Ladder = { bottom: number; top: number }

export const BOARD_SIZE = 100
export const GRID_COLS = 10
export const GRID_ROWS = 10
export const SNAKE_COUNT = 5
export const LADDER_COUNT = 5

// Konversi nomor kotak (1-100) ke posisi visual (row, col)
// row 0 = paling atas (baris ke-10), row 9 = paling bawah (baris ke-1)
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

export function generateBoard(): { snakes: Snake[]; ladders: Ladder[] } {
  const used = new Set<number>()
  const snakes: Snake[] = []
  const ladders: Ladder[] = []

  // Tangga: bottom 3-62, top = bottom + 8..25 (maks 95)
  for (let i = 0; i < LADDER_COUNT; i++) {
    let bottom = 0, top = 0, attempts = 0
    do {
      attempts++
      bottom = 3 + Math.floor(Math.random() * 60)
      top = bottom + 8 + Math.floor(Math.random() * 18)
      if (top > 95) top = 95
    } while (attempts < 50 && (used.has(bottom) || used.has(top) || bottom === top))
    if (!used.has(bottom) && !used.has(top) && bottom !== top) {
      used.add(bottom); used.add(top)
      ladders.push({ bottom, top })
    }
  }

  // Ular: head 30-96, tail = head - 8..25 (min 3)
  for (let i = 0; i < SNAKE_COUNT; i++) {
    let head = 0, tail = 0, attempts = 0
    do {
      attempts++
      head = 30 + Math.floor(Math.random() * 67)
      tail = head - (8 + Math.floor(Math.random() * 18))
      if (tail < 3) tail = 3
    } while (attempts < 50 && (used.has(head) || used.has(tail) || head === tail))
    if (!used.has(head) && !used.has(tail) && head !== tail) {
      used.add(head); used.add(tail)
      snakes.push({ head, tail })
    }
  }

  return { snakes, ladders }
}

export function resolvePosition(
  pos: number,
  snakes: Snake[],
  ladders: Ladder[]
): { newPos: number; event: 'snake' | 'ladder' | 'none' } {
  const snake = snakes.find(s => s.head === pos)
  if (snake) return { newPos: snake.tail, event: 'snake' }

  const ladder = ladders.find(l => l.bottom === pos)
  if (ladder) return { newPos: ladder.top, event: 'ladder' }

  return { newPos: pos, event: 'none' }
}

export function calculateNextPosition(pos: number, dadu: number): number {
  let next = pos + dadu
  if (next > BOARD_SIZE) {
    next = BOARD_SIZE - (next - BOARD_SIZE)
  }
  return next
}
