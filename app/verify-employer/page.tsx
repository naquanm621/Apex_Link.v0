import Link from 'next/link'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/session'
import { Card } from '@/components/ui/card'
import { SignOutButton } from '@/components/sign-out-button'
import { ResendVerificationButton } from '@/components/resend-verification-button'
import { BetaNotice } from '@/components/beta-notice'

const COPY = {
  'personal-domain': {
    title: 'A company email is required',
    body: (email: string) => (
      <>
        <span className="font-medium text-foreground">{email}</span> is a
        personal mailbox, so it can&apos;t show that you work for an employer.
        Sign out and create your employer account with your work address.
      </>
    ),
  },
  unverified: {
    title: 'Verify your company email',
    body: (email: string) => (
      <>
        We sent a verification link to{' '}
        <span className="font-medium text-foreground">{email}</span>. Click it
        to continue.
      </>
    ),
  },
  pending: {
    title: 'Your employer account is under review',
    body: (email: string) => (
      <>
        Thanks for signing up. During the beta, the ApexLink team reviews every
        employer account (
        <span className="font-medium text-foreground">{email}</span>) before it
        can post cohorts or see applicant information. This protects
        candidates&apos; data from anyone posing as an employer. Check back
        here; your dashboard unlocks as soon as you&apos;re approved.
      </>
    ),
  },
} as const

// Where employers wait until they're cleared. Deliberately NOT under
// /employer and NOT using requireRole('employer'), which would redirect here
// again (a loop).
export default async function VerifyEmployerPage() {
  const user = await requireUser()
  if (user.role !== 'employer') redirect('/candidate')
  if (user.employerAccess === 'approved') redirect('/employer')

  const copy = COPY[user.employerAccess]

  return (
    <main className="min-h-svh bg-background flex items-center justify-center px-4">
      <Card className="w-full max-w-md p-6 flex flex-col gap-4">
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-widest text-primary"
        >
          ApexLink
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {copy.title}
        </h1>
        <p className="text-sm text-muted-foreground">{copy.body(user.email)}</p>
        {user.employerAccess === 'unverified' && (
          <ResendVerificationButton email={user.email} />
        )}
        <BetaNotice />
        <div className="flex justify-end">
          <SignOutButton />
        </div>
      </Card>
    </main>
  )
}
