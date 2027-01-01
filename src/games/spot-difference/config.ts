export type Difference = {
  id: number
  x: number
  y: number
  size: number
  type: 'blur' | 'emoji' | 'text' | 'dot'
  content?: string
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
const COLORS = ['#ED1C24', '#0070C0', '#00A650', '#FFD700', '#7030A0', '#FF8C00']

// Distribusi final 10 perbedaan: 2 blur, 2 dot, 2 text, 4 emoji
function buildTypeList(count: number): Difference['type'][] {
  const base: Difference['type'][] = []
  if (count === 10) {
    base.push('blur', 'blur')
    base.push('dot', 'dot')
    base.push('text', 'text')
    base.push('emoji', 'emoji', 'emoji', 'emoji')
  } else {
    const types: Difference['type'][] = ['blur', 'dot', 'text', 'emoji']
    for (let i = 0; i < count; i++) {
      base.push(types[i % types.length])
    }
  }
  return base.sort(() => Math.random() - 0.5)
}

export function generateSpotSession(
  differenceCount: number = 10
): SpotDifferenceSession {
  const bgImage = BG_IMAGES[Math.floor(Math.random() * BG_IMAGES.length)]
  const typeList = buildTypeList(differenceCount)

  const differences: Difference[] = []
  let attempts = 0
  const maxAttempts = 500

  while (differences.length < differenceCount && attempts < maxAttempts) {
    attempts++
    const x = 10 + Math.random() * 80
    const y = 10 + Math.random() * 80

    const type = typeList[differences.length]

    // dot lebih kecil
    const size = type === 'dot'
      ? 3 + Math.random() * 2
      : 6 + Math.random() * 4

    const tooClose = differences.some(d => {
      const dx = d.x - x
      const dy = d.y - y
      return Math.sqrt(dx * dx + dy * dy) < 14
    })
    if (tooClose) continue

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

  const timerSeconds = Math.max(120, differenceCount * 18)
  return { bgImage, differences, timerSeconds }
}