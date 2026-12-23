import Game from './Game'
import type { GamePlugin } from '../types'

export const roomPuzzle: GamePlugin = {
  id: 'room_puzzle',
  name: 'Tidy Sort',
  description: 'Bereskan mobil & part Daihatsu ke wadah yang sesuai.',
  stages: [{ id: 0, label: 'Main' }],
  component: Game,
}
