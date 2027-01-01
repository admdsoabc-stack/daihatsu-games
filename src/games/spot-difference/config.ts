export type Difference = {
    id: number
    x: number       // persen 0-100 (pusat)
    y: number       // persen 0-100 (pusat)
    size: number    // persen (lebar/tinggi)
    type: 'blur' | 'emoji' | 'text' | 'dot'
    content?: string // emoji / teks / warna
  }
  
  export type SpotDifferenceSession = {
    bgImage: string
    differences: Difference[]
    timerSeconds: number
  }
  
  const BUCKET = 'https://dtojpdinhmhigykgdmpb.supabase.co/storage/v1/object/public/public-assets/room-puzzle'
  
  export const BG_IMAGES: string[] = [
    `${BUCKET}/BG%20(1).jpg`,
    `${BUCKET}/BG%20(2).jpg`,
    `${BUCKET}/BG%20(3).jpg`,
    `${BUCKET}/BG%20(4).jpg`,
    `${BUCKET}/BG%20(5).jpg`,
    `${BUCKET}/BG%20(6).jpg`,
    `${BUCKET}/BG%20(7).jpg`,
  ]
  
  const EMOJIS = ['🚗', '⚙️', '🔧', '🛞', '🛢️', '💡', '🎨', '🔑']
  const TEXTS = ['Daihatsu', 'FunTasik', 'Servis', 'Promo', 'Ayla', 'Xenia']
  const COLORS = ['#ED1C24', '#0070C0', '#00A650', '#FFD700', '#7030A0']
  
  // Generate sesi: BG acak + N perbedaan acak
  export function generateSpotSession(
    differenceCount: number = 10
  ): SpotDifferenceSession {
    const bgImage = BG_IMAGES[Math.floor(Math.random() * BG_IMAGES.length)]
  
    // Generate posisi acak, hindari tumpang tindih
    const differences: Difference[] = []
    let attempts = 0
    const maxAttempts = 500
  
    while (differences.length < differenceCount && attempts < maxAttempts) {
      attempts++
      const x = 10 + Math.random() * 80  // 10-90%
      const y = 10 + Math.random() * 80  // 10-90%
      const size = 7 + Math.random() * 5 // 7-12%
  
      // Cek apakah terlalu dekat dengan perbedaan lain
      const tooClose = differences.some(d => {
        const dx = d.x - x
        const dy = d.y - y
        const dist = Math.sqrt(dx * dx + dy * dy)
        return dist < 12 // minimal jarak 12% antar perbedaan
      })
  
      if (tooClose) continue
  
      // Pilih jenis perbedaan (random)
      const types: Difference['type'][] = ['blur', 'emoji', 'text', 'dot']
      const type = types[Math.floor(Math.random() * types.length)]
  
      let content: string | undefined
      if (type === 'emoji') {
        content = EMOJIS[Math.floor(Math.random() * EMOJIS.length)]
      } else if (type === 'text') {
        content = TEXTS[Math.floor(Math.random() * TEXTS.length)]
      } else if (type === 'dot') {
        content = COLORS[Math.floor(Math.random() * COLORS.length)]
      }
  
      differences.push({
        id: differences.length + 1,
        x,
        y,
        size,
        type,
        content,
      })
    }
  
    // Timer 3 menit untuk 10 perbedaan (bisa disesuaikan berdasarkan jumlah)
    const timerSeconds = Math.max(120, differenceCount * 18)
  
    return {
      bgImage,
      differences,
      timerSeconds,
    }
  }