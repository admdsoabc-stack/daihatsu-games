import { supabase } from './supabase'

export type Staff = {
  id: string
  name: string
  role: string
  photo_url: string | null
  phone: string | null
  whatsapp: string | null
  display_order: number
  is_active: boolean
}

export type Promo = {
  id: string
  title: string
  subtitle: string | null
  image_url: string | null
  cta_url: string | null
  display_order: number
  is_active: boolean
}

export async function getStaff(): Promise<Staff[]> {
  const { data } = await supabase
    .from('staff')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
  return (data ?? []) as Staff[]
}

export async function getPromos(): Promise<Promo[]> {
  const { data } = await supabase
    .from('promos')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
  return (data ?? []) as Promo[]
}

export type OperatingHour = {
  id: string
  day_of_week: number
  open_time: string | null   // format 'HH:MM:SS'
  close_time: string | null
  is_open: boolean
}

export async function getOperatingHours(): Promise<OperatingHour[]> {
  const { data } = await supabase
    .from('operating_hours')
    .select('*')
    .order('day_of_week', { ascending: true })
  return (data ?? []) as OperatingHour[]
}

// Helper: cek apakah sekarang buka berdasarkan operating_hours
export function isOpenNow(hours: OperatingHour[]): { open: boolean; today: OperatingHour | null } {
  const now = new Date()
  const todayDay = now.getDay() // 0 = Minggu
  const today = hours.find(h => h.day_of_week === todayDay) ?? null

  if (!today || !today.is_open || !today.open_time || !today.close_time) {
    return { open: false, today }
  }

  // Parse 'HH:MM:SS' → menit sejak 00:00
  const parseTime = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const openMin = parseTime(today.open_time)
  const closeMin = parseTime(today.close_time)

  return { open: nowMinutes >= openMin && nowMinutes < closeMin, today }
}

// Helper: format jam untuk ditampilkan
export function formatHour(time: string | null): string {
  if (!time) return '-'
  const [h, m] = time.split(':')
  return `${h}.${m}`
}

// Helper: label hari
export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']