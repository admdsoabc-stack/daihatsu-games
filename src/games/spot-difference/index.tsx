import Game from './Game'
import type { GamePlugin } from '../types'

export const spotDifference: GamePlugin = {
  id: 'spot_difference',
  name: 'Cari Perbedaan',
  description: 'Temukan perbedaan pada gambar mobil Daihatsu.',
  stages: [
    { id: 1, label: 'Stage 1' },
    { id: 0, label: '🎲 Random', isRandom: true },
  ],
  component: Game,
}