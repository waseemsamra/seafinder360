import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export type Role = 'admin' | 'user' | 'vendor' | 'agent' | 'staff'

export const ROLE_LEVELS: Record<Role, number> = {
  admin: 100,
  staff: 80,
  agent: 60,
  vendor: 40,
  user: 10,
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return { user, profile }
}

export async function requireRole(allowedRoles: Role[]) {
  const auth = await getCurrentUser()
  if (!auth?.user || !auth?.profile) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  if (auth.profile.status === 'suspended' || auth.profile.status === 'banned') {
    return { error: NextResponse.json({ error: 'Account disabled' }, { status: 403 }) }
  }

  const roleMap: Record<number, Role> = { 1: 'admin', 2: 'user', 3: 'vendor', 4: 'agent', 5: 'staff' }
  const userRole = roleMap[auth.profile.role_id] || 'user'

  if (!allowedRoles.includes(userRole)) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  const supabase = await createClient()
  return { user: auth.user, profile: auth.profile, role: userRole, supabase }
}

export async function requireAdmin() {
  return requireRole(['admin'])
}
