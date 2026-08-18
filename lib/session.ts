import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: 'candidate' | 'employer'
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null
  const u = session.user as unknown as SessionUser & { role?: string }
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role === 'employer' ? 'employer' : 'candidate',
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect('/sign-in')
  return user
}

export async function requireRole(
  role: 'candidate' | 'employer',
): Promise<SessionUser> {
  const user = await requireUser()
  if (user.role !== role) {
    redirect(user.role === 'employer' ? '/employer' : '/candidate')
  }
  return user
}
