// Generate line art dari gambar PNG via Sobel edge detection
// Output: canvas dengan garis hitam di background putih
export async function generateLineArt(imageUrl: string, size: number = 400): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        // Hitung dimensi target (persegi, dengan padding)
        const maxDim = size - 20 // padding 10px each side
        const ratio = img.width / img.height
        let w, h
        if (ratio > 1) {
          w = maxDim
          h = maxDim / ratio
        } else {
          h = maxDim
          w = maxDim * ratio
        }
  
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, size, size)
  
        // Gambar PNG ke canvas (dengan padding)
        const offsetX = (size - w) / 2
        const offsetY = (size - h) / 2
        ctx.drawImage(img, offsetX, offsetY, w, h)
  
        // Ambil data pixel
        const imageData = ctx.getImageData(0, 0, size, size)
        const data = imageData.data
  
        // Konversi ke grayscale
        const gray = new Float32Array(size * size)
        for (let i = 0; i < size * size; i++) {
          const r = data[i * 4]
          const g = data[i * 4 + 1]
          const b = data[i * 4 + 2]
          const a = data[i * 4 + 3] / 255 // alpha
          // Jika transparan → putih (255)
          gray[i] = a < 0.1 ? 255 : (0.299 * r + 0.587 * g + 0.114 * b)
        }
  
        // Sobel edge detection
        const edge = new Float32Array(size * size)
        for (let y = 1; y < size - 1; y++) {
          for (let x = 1; x < size - 1; x++) {
            const i = y * size + x
            const gx =
              -1 * gray[i - size - 1] + 1 * gray[i - size + 1] +
              -2 * gray[i - 1] + 2 * gray[i + 1] +
              -1 * gray[i + size - 1] + 1 * gray[i + size + 1]
            const gy =
              -1 * gray[i - size - 1] - 2 * gray[i - size] - 1 * gray[i - size + 1] +
              1 * gray[i + size - 1] + 2 * gray[i + size] + 1 * gray[i + size + 1]
            edge[i] = Math.sqrt(gx * gx + gy * gy)
          }
        }
  
        // Threshold → garis hitam
        const threshold = 60
        const output = ctx.createImageData(size, size)
        for (let i = 0; i < size * size; i++) {
          const isEdge = edge[i] > threshold
          const val = isEdge ? 0 : 255
          output.data[i * 4] = val
          output.data[i * 4 + 1] = val
          output.data[i * 4 + 2] = val
          output.data[i * 4 + 3] = 255
        }
  
        ctx.putImageData(output, 0, 0)
        resolve(canvas)
      }
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = imageUrl
    })
  }