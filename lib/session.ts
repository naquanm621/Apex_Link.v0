import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import {
  emailVerificationRequired,
  employerAccess,
  type EmployerAccess,
} from '@/lib/employer-verification'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: 'candidate' | 'employer'
  // Only meaningful for employers; candidates are always 'approved' here.
  employerAccess: EmployerAccess
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return null
  const u = session.user as typeof session.user & {
    role?: string
    employerStatus?: string
  }
  const role = u.role === 'employer' ? 'employer' : 'candidate'
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role,
    employerAccess:
      role === 'employer'
        ? employerAccess(
            {
              email: u.email,
              emailVerified: u.emailVerified,
              employerStatus: u.employerStatus ?? 'pending',
            },
            { requireEmailVerification: emailVerificationRequired() },
          )
        : 'approved',
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect('/sign-in')
  return user
}

// Every employer page and server action calls requireRole('employer'), so
// this is the single gate that keeps unapproved employers away from cohorts
// and applicant data, even if they call a server action directly.
export async function requireRole(
  role: 'candidate' | 'employer',
): Promise<SessionUser> {
  const user = await requireUser()
  if (user.role !== role) {
    redirect(user.role === 'employer' ? '/employer' : '/candidate')
  }
  if (role === 'employer' && user.employerAccess !== 'approved') {
    redirect('/verify-employer')
  }
  return user
}
