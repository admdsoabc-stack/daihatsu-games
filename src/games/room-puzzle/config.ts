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

// 3 kategori = 3 model mobil (masing-masing 3 gambar = 9 total untuk Step 17A)
// Nanti bisa ditambah jadi 9 kategori (27 gambar)
export const CATEGORIES: PuzzleCategory[] = [
  { id: 'terios', name: 'Terios', icon: '🚙', image: '/assets/room-puzzle/terios.png' },
  { id: 'xenia',  name: 'Xenia',  icon: '🚐', image: '/assets/room-puzzle/xenia.png' },
  { id: 'ayla',   name: 'Ayla',   icon: '🚗', image: '/assets/room-puzzle/ayla.png' },
]

// Placeholder dulu pakai Unsplash; nanti ganti ke /assets/room-puzzle/xxx.png
export const ITEMS: PuzzleItem[] = [
  // Kategori Terios (3 gambar)
  { id: 't1', name: 'Terios 1', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=200&q=60', category: 'terios' },
  { id: 't2', name: 'Terios 2', image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=200&q=60', category: 'terios' },
  { id: 't3', name: 'Terios 3', image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=200&q=60', category: 'terios' },

  // Kategori Xenia (3 gambar)
  { id: 'x1', name: 'Xenia 1', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=200&q=60', category: 'xenia' },
  { id: 'x2', name: 'Xenia 2', image: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=200&q=60', category: 'xenia' },
  { id: 'x3', name: 'Xenia 3', image: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?auto=format&fit=crop&w=200&q=60', category: 'xenia' },

  // Kategori Ayla (3 gambar)
  { id: 'a1', name: 'Ayla 1', image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=200&q=60', category: 'ayla' },
  { id: 'a2', name: 'Ayla 2', image: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=200&q=60', category: 'ayla' },
  { id: 'a3', name: 'Ayla 3', image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=200&q=60', category: 'ayla' },
]

export const BG_IMAGE = '/assets/room-puzzle/bg-showroom.jpg'
// Fallback untuk testing sebelum asset tersedia:
// 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=1200&q=80'
