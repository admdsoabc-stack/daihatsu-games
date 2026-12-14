import { supabase } from './supabase'

export async function saveGameResult(
  gameType: string,
  stageId: number,
  score: number,
  duration: number
) {
  // Generate ID unik untuk mencegah duplikasi (idempotency)
  const clientId = crypto.randomUUID()

  const { data, error } = await supabase.rpc('award_game_points', {
    p_client_id: clientId,
    p_game_type: gameType,
    p_stage_id: stageId,
    p_score: score,
    p_duration_seconds: duration
  })

  if (error) {
    console.error('Gagal menyimpan poin:', error)
    throw error
  }

  return data // Mengembalikan { success: true, points_earned: 10 }
}