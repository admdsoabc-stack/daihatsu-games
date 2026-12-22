// ============================================
// SOUND ENGINE — Web Audio API (no external assets)
// ============================================

let audioCtx: AudioContext | null = null
let muted = false

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

export function setMuted(m: boolean) {
  muted = m
}

export function isMuted() {
  return muted
}

// Tone generator sederhana
function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume: number = 0.2,
  startTime?: number
) {
  if (muted) return
  const ctx = getCtx()
  const t = startTime ?? ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, t)

  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(t)
  osc.stop(t + duration)
}

// ============================================
// SFX untuk game
// ============================================

// Suara berhasil (ditemukan kata / perbedaan)
export function playSuccess() {
  if (muted) return
  const ctx = getCtx()
  const now = ctx.currentTime
  playTone(523.25, 0.12, 'sine', 0.25, now)        // C5
  playTone(659.25, 0.12, 'sine', 0.25, now + 0.1)  // E5
  playTone(783.99, 0.18, 'sine', 0.25, now + 0.2)  // G5
}

// Suara salah
export function playWrong() {
  if (muted) return
  const ctx = getCtx()
  const now = ctx.currentTime
  playTone(200, 0.15, 'sawtooth', 0.2, now)
  playTone(150, 0.2, 'sawtooth', 0.2, now + 0.1)
}

// Suara menang (game selesai)
export function playWin() {
  if (muted) return
  const ctx = getCtx()
  const now = ctx.currentTime
  const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
  notes.forEach((f, i) => {
    playTone(f, 0.2, 'triangle', 0.25, now + i * 0.12)
  })
}

// Suara game over (kalah / waktu habis)
export function playGameOver() {
  if (muted) return
  const ctx = getCtx()
  const now = ctx.currentTime
  const notes = [392, 349.23, 329.63, 261.63] // G4 F4 E4 C4
  notes.forEach((f, i) => {
    playTone(f, 0.35, 'sine', 0.22, now + i * 0.18)
  })
}

// Suara detak/deg-degan saat waktu mau habis
export function playTick() {
  if (muted) return
  playTone(880, 0.06, 'square', 0.12)
}

// ============================================
// Background music sederhana (loop arpeggio lembut)
// ============================================

let bgmInterval: number | null = null

export function startBgm() {
  if (muted || bgmInterval) return
  const ctx = getCtx()
  // Arpeggio lembut C-E-G-E, loop tiap 2 detik
  const notes = [261.63, 329.63, 392.0, 329.63]
  let i = 0
  bgmInterval = window.setInterval(() => {
    if (muted) return
    const now = ctx.currentTime
    playTone(notes[i % notes.length], 0.4, 'sine', 0.05, now)
    i++
  }, 500)
}

export function stopBgm() {
  if (bgmInterval) {
    clearInterval(bgmInterval)
    bgmInterval = null
  }
}
