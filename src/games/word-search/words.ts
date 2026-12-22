export const DAIHATSU_WORDS = [
  // Model Daihatsu
  'AYLA',
  'XENIA',
  'TERIOS',
  'SIRION',
  'ROCKY',
  'LUXIO',
  'GRANMAX',
  'AGYA',
  'SIGRA',
  'HYBRID',
  'SIRION',
  'HIMAX',
  'HIJET',
  'TAFT',
  'ZEBRA',
  'TARUNA',
  'CHARADE',
  'FEROZA',
    'CERIA',
    'DAIHATSU',
    'SAHABAT',
    'CARE',
    'HEMAT',
    'IRIT',
    'KELUARGA',
    'ADVENTURE',
    'BAHAGIA',
    'PERTAMA',
    'SMART',
    'ASTRA',
    'RAMAH',
    'MUDAH',
    'SERU',
    'EKSIS',
    'IMPIAN',
  // Umum terkait mobil/servis
  'MESIN',
    'WIPER',
  'OLI',
  'BAN',
  'REM',
  'SERVIS',
  'BENGKEL',
  'MOBIL',
  'SPION',
  'KACA',
  'LAMPU',
  'KLAKSON',
  'RADIATOR',
  'AKI',
  'KOPLING',
  'STIR',
  'PINTU',
  'KURSI',
  'SABUK',
  'BAUT',
  'CAT',
]
  
  export type PlacedWord = {
    word: string
    row: number
    col: number
    direction: 'H' | 'V' | 'D' // Horizontal, Vertical, Diagonal (kanan-bawah)
    found: boolean
  }
  
  export const GRID_SIZE = 10
  
  // Generate grid dengan kata-kata yang ditempatkan secara acak
  export function generateGrid(wordCount: number = 4): { grid: string[][], placed: PlacedWord[] } {
    const size = GRID_SIZE
    const grid: string[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => '')
    )
  
    // Ambil kata secara acak
    const shuffled = [...DAIHATSU_WORDS].sort(() => Math.random() - 0.5)
    const selectedWords = shuffled.filter(w => w.length <= size).slice(0, wordCount)
  
    const placed: PlacedWord[] = []
  
    for (const word of selectedWords) {
      let success = false
      let attempts = 0
  
      while (!success && attempts < 200) {
        attempts++
        const dir: 'H' | 'V' | 'D' = (['H', 'V', 'D'] as const)[Math.floor(Math.random() * 3)]
        const row = Math.floor(Math.random() * size)
        const col = Math.floor(Math.random() * size)
  
        if (canPlace(grid, word, row, col, dir)) {
          for (let i = 0; i < word.length; i++) {
            const r = dir === 'H' ? row : row + i
            const c = dir === 'V' ? col : col + i
            grid[r][c] = word[i]
          }
          placed.push({ word, row, col, direction: dir, found: false })
          success = true
        }
      }
    }
  
    // Isi sisa sel kosong dengan huruf acak
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!grid[r][c]) {
          grid[r][c] = letters[Math.floor(Math.random() * letters.length)]
        }
      }
    }
  
    return { grid, placed }
  }
  
  function canPlace(grid: string[][], word: string, row: number, col: number, dir: 'H' | 'V' | 'D'): boolean {
    const size = grid.length
    for (let i = 0; i < word.length; i++) {
      const r = dir === 'H' ? row : row + i
      const c = dir === 'V' ? col : col + i
      if (r >= size || c >= size) return false
      if (grid[r][c] !== '' && grid[r][c] !== word[i]) return false
    }
    return true
  }
