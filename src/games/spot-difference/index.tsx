import Game from './Game'
import type { GamePlugin } from '../types'

export const spotDifference: GamePlugin = {
  id: 'spot_difference',
  name: 'Cari Perbedaan',
  description: 'Temukan perbedaan pada gambar mobil Daihatsu.',
  stages: 1,
  component: Game,
}