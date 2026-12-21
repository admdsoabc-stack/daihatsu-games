import Game from './Game'
import type { GamePlugin } from '../types'

export const wordSearch: GamePlugin = {
  id: 'word_search',
  name: 'Cari Kata',
  description: 'Temukan kata-kata tersembunyi bertema Daihatsu.',
  stages: [
    { id: 1, label: 'Stage 1' },
    { id: 0, label: '🎲 Random', isRandom: true },
  ],
  component: Game,
}