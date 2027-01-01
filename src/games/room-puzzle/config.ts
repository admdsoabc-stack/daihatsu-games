export type PuzzleItem = {
  id: string
  name: string
  image: string
  category: string
}

export type PuzzleCategory = {
  id: string
  name: string
  icon: string
  image: string
}

const BUCKET = 'https://dtojpdinhmhigykgdmpb.supabase.co/storage/v1/object/public/public-assets/room-puzzle'

// Daftar semua mobil (1 file = 1 kategori)
// Nama kategori = nama file tanpa ekstensi (dirapikan)
export const ALL_CARS: { id: string; name: string; file: string; icon: string }[] = [
  { id: 'ayla-red',         name: 'Ayla Red',         file: 'Ayla%20Red.png',             icon: '🚗' },
  { id: 'granmax-bv',       name: 'GranMax BV',       file: 'Granmax%20BV.png',           icon: '🚐' },
  { id: 'granmax-minibus',  name: 'GranMax Minibus',  file: 'Granmax%20Minibus.png',      icon: '🚐' },
  { id: 'granmax-pu-grey',  name: 'GranMax PU Grey',  file: 'Granmax%20PU%20Grey.png',    icon: '🛻' },
  { id: 'luxio-grey',       name: 'Luxio Grey',       file: 'Luxio%20Grey.png',           icon: '🚌' },
  { id: 'luxio-silver',     name: 'Luxio Silver',     file: 'Luxio%20Silver.png',         icon: '🚌' },
  { id: 'new-sirion',       name: 'New Sirion',       file: 'New%20Sirion.png',           icon: '🚗' },
  { id: 'new-terios',       name: 'New Terios',       file: 'New%20Terios.png',           icon: '🚙' },
  { id: 'new-xenia-white',  name: 'New Xenia White',  file: 'New%20Xenia%20White.png',    icon: '🚐' },
  { id: 'rocky-hybrid',     name: 'Rocky Hybrid',     file: 'Rocky%20Hybrid.png',         icon: '🚙' },
  { id: 'rocky-white',      name: 'Rocky White',      file: 'Rocky%20White.webp',         icon: '🚙' },
  { id: 'sigra-black',      name: 'Sigra Black',      file: 'Sigra%20Black.png',          icon: '🚗' },
  { id: 'sigra-blue',       name: 'Sigra Blue',       file: 'Sigra%20Blue.png',           icon: '🚗' },
  { id: 'sigra-silver',     name: 'Sigra Silver',     file: 'Sigra%20Silver.png',         icon: '🚗' },
  { id: 'terios-old-black', name: 'Terios Old Black', file: 'Terios%20Old%20Black.png',   icon: '🚙' },
  { id: 'terios-old-white', name: 'Terios Old White', file: 'Terios%20Old%20White.png',   icon: '🚙' },
  { id: 'xenia-blue',       name: 'Xenia Blue',       file: 'Xenia%20Blue.png',           icon: '🚐' },
]

export const BG_IMAGES: string[] = [
  `${BUCKET}/BG%20(1).jpg`,
  `${BUCKET}/BG%20(2).jpg`,
  `${BUCKET}/BG%20(3).jpg`,
  `${BUCKET}/BG%20(4).jpg`,
  `${BUCKET}/BG%20(5).jpg`,
  `${BUCKET}/BG%20(6).jpg`,
  `${BUCKET}/BG%20(7).jpg`,
]

// Generate sesi: 3 kategori acak × 3 item (9 item total)
// Setiap kategori = 3 gambar PERSIS SAMA (copy dari file yang sama)
export function generatePuzzleSession(): {
  categories: PuzzleCategory[]
  items: PuzzleItem[]
} {
  const shuffled = [...ALL_CARS].sort(() => Math.random() - 0.5)
  const picked = shuffled.slice(0, 3)

  const categories: PuzzleCategory[] = picked.map(car => ({
    id: car.id,
    name: car.name,
    icon: car.icon,
    image: `${BUCKET}/${car.file}`,
  }))

  const items: PuzzleItem[] = []
  picked.forEach(car => {
    const url = `${BUCKET}/${car.file}`
    for (let i = 0; i < 3; i++) {
      items.push({
        id: `${car.id}-${i}`,
        name: car.name,
        image: url,
        category: car.id,
      })
    }
  })

  return { categories, items }
}