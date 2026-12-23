import Game from './Game'
import type { GamePlugin } from '../types'

export const coloring: GamePlugin = {
  id: 'coloring',
  name: 'Mewarnai',
  description: 'Warnai mobil Daihatsu sesuka hatimu, lalu simpan atau share!',
  stages: [
    { id: 0, label: 'Mewarnai' }
  ],
  component: Game,
}
