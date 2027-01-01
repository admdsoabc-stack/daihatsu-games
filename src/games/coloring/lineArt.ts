// Generate line art dari gambar PNG via Sobel edge detection
// Output: canvas dengan garis hitam di background putih
export async function generateLineArt(imageUrl: string, size: number = 400): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      // PENTING: crossOrigin harus di-set SEBELUM src
      img.crossOrigin = 'anonymous'
  
      const timeout = setTimeout(() => {
        reject(new Error('Timeout loading image (8s)'))
      }, 8000)
  
      img.onload = () => {
        clearTimeout(timeout)
        try {
          const maxDim = size - 20
          const ratio = img.width / img.height
          let w: number, h: number
          if (ratio > 1) { w = maxDim; h = maxDim / ratio }
          else { h = maxDim; w = maxDim * ratio }
  
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')!
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, size, size)
  
          const offsetX = (size - w) / 2
          const offsetY = (size - h) / 2
          ctx.drawImage(img, offsetX, offsetY, w, h)
  
          const imageData = ctx.getImageData(0, 0, size, size)
          const data = imageData.data
  
          const gray = new Float32Array(size * size)
          for (let i = 0; i < size * size; i++) {
            const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2]
            const a = data[i * 4 + 3] / 255
            gray[i] = a < 0.1 ? 255 : (0.299 * r + 0.587 * g + 0.114 * b)
          }
  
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
  
          const threshold = 60
          const output = ctx.createImageData(size, size)
          for (let i = 0; i < size * size; i++) {
            const val = edge[i] > threshold ? 0 : 255
            output.data[i * 4] = val
            output.data[i * 4 + 1] = val
            output.data[i * 4 + 2] = val
            output.data[i * 4 + 3] = 255
          }
  
          ctx.putImageData(output, 0, 0)
          resolve(canvas)
        } catch (err) {
          reject(err)
        }
      }
  
      img.onerror = () => {
        clearTimeout(timeout)
        reject(new Error('Failed to load image (404 atau CORS)'))
      }
  
      // Cache buster — paksa browser fetch ulang dengan header CORS
      img.src = `${imageUrl}?cache_bust=${Date.now()}`
    })
  }