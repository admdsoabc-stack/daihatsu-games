export type ColoringShape = {
  id: string
  name: string
  viewBox: string
  paths: { id: string; d: string; defaultColor?: string }[]
}

export const COLORING_SHAPES: ColoringShape[] = [
  {
    id: 'car-simple',
    name: 'Mobil Sederhana',
    viewBox: '0 0 200 120',
    paths: [
      { id: 'body', d: 'M20 70 L40 40 L120 40 L150 60 L180 70 L180 90 L20 90 Z', defaultColor: '#ffffff' },
      { id: 'window-front', d: 'M50 48 L90 48 L90 68 L45 68 Z', defaultColor: '#ffffff' },
      { id: 'window-rear', d: 'M95 48 L130 48 L130 68 L95 68 Z', defaultColor: '#ffffff' },
      { id: 'wheel-front', d: 'M60 90 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', defaultColor: '#ffffff' },
      { id: 'wheel-rear', d: 'M140 90 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', defaultColor: '#ffffff' },
    ]
  },
  {
    id: 'car-suv',
    name: 'SUV Sederhana',
    viewBox: '0 0 220 130',
    paths: [
      { id: 'body', d: 'M15 80 L35 45 L130 45 L165 65 L205 75 L205 95 L15 95 Z', defaultColor: '#ffffff' },
      { id: 'window-front', d: 'M55 52 L100 52 L100 72 L45 72 Z', defaultColor: '#ffffff' },
      { id: 'window-rear', d: 'M105 52 L140 52 L140 72 L105 72 Z', defaultColor: '#ffffff' },
      { id: 'wheel-front', d: 'M65 95 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0', defaultColor: '#ffffff' },
      { id: 'wheel-rear', d: 'M155 95 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0', defaultColor: '#ffffff' },
    ]
  },
  {
    id: 'truck',
    name: 'Truk Sederhana',
    viewBox: '0 0 220 130',
    paths: [
      { id: 'cabin', d: 'M20 80 L50 45 L90 45 L90 95 L20 95 Z', defaultColor: '#ffffff' },
      { id: 'cargo', d: 'M95 45 L200 45 L200 95 L95 95 Z', defaultColor: '#ffffff' },
      { id: 'window', d: 'M55 55 L85 55 L85 72 L55 72 Z', defaultColor: '#ffffff' },
      { id: 'wheel-front', d: 'M55 95 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', defaultColor: '#ffffff' },
      { id: 'wheel-rear', d: 'M165 95 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0', defaultColor: '#ffffff' },
    ]
  }
]

export const COLOR_PALETTE = [
  '#ED1C24', // Daihatsu red
  '#000000',
  '#ffffff',
  '#FFD700',
  '#FF8C00',
  '#00A650',
  '#0070C0',
  '#7030A0',
  '#8B4513',
  '#C0C0C0',
]
