import Game from './Game'
import type { GamePlugin } from '../types'

export const slidePuzzle: GamePlugin = {
  id: 'slide_puzzle',
  name: 'Puzzle Geser',
  description: 'Susun potongan gambar mobil Daihatsu kembali seperti semula.',
  stages: [{ id: 0, label: 'Main' }],
  component: Game,
}
