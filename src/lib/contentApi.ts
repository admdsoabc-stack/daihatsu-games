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