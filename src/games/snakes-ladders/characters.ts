export type CarCharacter = {
  id: string
  name: string
  emoji: string
  color: string
  image?: string // nanti diisi URL PNG dari Supabase Storage
}

export const CAR_CHARACTERS: CarCharacter[] = [
  { id: 'terios',  name: 'Terios',  emoji: '🚙', color: '#ED1C24' },
  { id: 'xenia',   name: 'Xenia',   emoji: '🚐', color: '#0070C0' },
  { id: 'ayla',    name: 'Ayla',    emoji: '🚗', color: '#FFD700' },
  { id: 'rocky',   name: 'Rocky',   emoji: '🛻', color: '#00A650' },
  { id: 'sirion',  name: 'Sirion',  emoji: '🚕', color: '#7030A0' },
  { id: 'sigra',   name: 'Sigra',   emoji: '🚘', color: '#FF8C00' },
  { id: 'granmax', name: 'GranMax', emoji: '🚚', color: '#8B4513' },
  { id: 'luxio',   name: 'Luxio',   emoji: '🚌', color: '#C0C0C0' },
]
