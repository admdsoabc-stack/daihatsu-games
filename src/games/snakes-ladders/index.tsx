import Game from './Game'
import type { GamePlugin } from '../types'

export const snakesLadders: GamePlugin = {
  id: 'snakes_ladders',
  name: 'Ular Tangga',
  description: 'Main ular tangga seru dengan teman atau CPU di satu HP!',
  stages: [{ id: 0, label: 'Main' }],
  component: Game,
}
