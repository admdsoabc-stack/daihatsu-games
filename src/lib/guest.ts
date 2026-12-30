const GUEST_COUNT_KEY = 'guest_games_played'
const GUEST_GAME_KEY = 'guest_active_game'

export const GUEST_LIMIT = 3

export function getGuestCount(): number {
  return parseInt(localStorage.getItem(GUEST_COUNT_KEY) ?? '0', 10) || 0
}

export function incrementGuestCount(): number {
  const next = getGuestCount() + 1
  localStorage.setItem(GUEST_COUNT_KEY, String(next))
  return next
}

export function resetGuestCount() {
  localStorage.removeItem(GUEST_COUNT_KEY)
}

export function getGuestGame(): string | null {
  return localStorage.getItem(GUEST_GAME_KEY)
}

export function setGuestGame(gameId: string) {
  localStorage.setItem(GUEST_GAME_KEY, gameId)
}

export function clearGuestGame() {
  localStorage.removeItem(GUEST_GAME_KEY)
}