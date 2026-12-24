export type Snake = { head: number; tail: number }
export type Ladder = { bottom: number; top: number }

export const BOARD_SIZE = 100
export const SNAKE_COUNT = 5
export const LADDER_COUNT = 5

export function generateBoard(): { snakes: Snake[]; ladders: Ladder[] } {
  const used = new Set<number>()
  const snakes: Snake[] = []
  const ladders: Ladder[] = []

  // Tangga: bottom 3-70, top = bottom + 5..15 (maks 95)
  for (let i = 0; i < LADDER_COUNT; i++) {
    let bottom = 0, top = 0, attempts = 0
    do {
      attempts++
      bottom = 3 + Math.floor(Math.random() * 68) // 3-70
      top = bottom + 5 + Math.floor(Math.random() * 15) // +5..+19
      if (top > 95) top = 95
    } while (attempts < 50 && (used.has(bottom) || used.has(top) || bottom === top))
    if (!used.has(bottom) && !used.has(top) && bottom !== top) {
      used.add(bottom); used.add(top)
      ladders.push({ bottom, top })
    }
  }

  // Ular: head 25-96, tail = head - 5..20 (min 3)
  for (let i = 0; i < SNAKE_COUNT; i++) {
    let head = 0, tail = 0, attempts = 0
    do {
      attempts++
      head = 25 + Math.floor(Math.random() * 72) // 25-96
      tail = head - (5 + Math.floor(Math.random() * 16)) // -5..-20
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

// Hitung posisi baru setelah lempar dadu (termasuk aturan mundur kalau > 100)
export function calculateNextPosition(pos: number, dadu: number): number {
  let next = pos + dadu
  if (next > BOARD_SIZE) {
    next = BOARD_SIZE - (next - BOARD_SIZE) // = 200 - next
  }
  return next
}
