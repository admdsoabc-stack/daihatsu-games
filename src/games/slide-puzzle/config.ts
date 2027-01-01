const BUCKET = 'https://dtojpdinhmhigykgdmpb.supabase.co/storage/v1/object/public/public-assets/room-puzzle'

// 17 gambar mobil Daihatsu — sama dengan Tidy Sort
export const SLIDE_IMAGES: { name: string; url: string }[] = [
  { name: 'Ayla Red',         url: `${BUCKET}/Ayla%20Red.png` },
  { name: 'GranMax BV',       url: `${BUCKET}/Granmax%20BV.png` },
  { name: 'GranMax Minibus',  url: `${BUCKET}/Granmax%20Minibus.png` },
  { name: 'GranMax PU Grey',  url: `${BUCKET}/Granmax%20PU%20Grey.png` },
  { name: 'Luxio Grey',       url: `${BUCKET}/Luxio%20Grey.png` },
  { name: 'Luxio Silver',     url: `${BUCKET}/Luxio%20Silver.png` },
  { name: 'New Sirion',       url: `${BUCKET}/New%20Sirion.png` },
  { name: 'New Terios',       url: `${BUCKET}/New%20Terios.png` },
  { name: 'New Xenia White',  url: `${BUCKET}/New%20Xenia%20White.png` },
  { name: 'Rocky Hybrid',     url: `${BUCKET}/Rocky%20Hybrid.png` },
  { name: 'Rocky White',      url: `${BUCKET}/Rocky%20White.webp` },
  { name: 'Sigra Black',      url: `${BUCKET}/Sigra%20Black.png` },
  { name: 'Sigra Blue',       url: `${BUCKET}/Sigra%20Blue.png` },
  { name: 'Sigra Silver',     url: `${BUCKET}/Sigra%20Silver.png` },
  { name: 'Terios Old Black', url: `${BUCKET}/Terios%20Old%20Black.png` },
  { name: 'Terios Old White', url: `${BUCKET}/Terios%20Old%20White.png` },
  { name: 'Xenia Blue',       url: `${BUCKET}/Xenia%20Blue.png` },
]

// Pilih 1 gambar acak untuk sesi
export function getRandomSlideImage(): { name: string; url: string } {
  return SLIDE_IMAGES[Math.floor(Math.random() * SLIDE_IMAGES.length)]
}