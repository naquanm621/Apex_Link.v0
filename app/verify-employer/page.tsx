import Link from 'next/link'
import { redirect } from 'next/navigation'
import { requireUser } from '@/lib/session'
import { Card } from '@/components/ui/card'
import { SignOutButton } from '@/components/sign-out-button'
import { ResendVerificationButton } from '@/components/resend-verification-button'

// Where unverified employers land. Deliberately NOT under /employer and NOT
// using requireRole('employer'), which would redirect here again (a loop).
export default async function VerifyEmployerPage() {
  const user = await requireUser()
  if (user.role !== 'employer') redirect('/candidate')
  if (user.employerAccess === 'verified') redirect('/employer')

  const personal = user.employerAccess === 'personal-domain'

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
          {personal ? 'A company email is required' : 'Verify your company email'}
        </h1>
        {personal ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{user.email}</span> is a
            personal mailbox, so it can&apos;t prove you work for an employer.
            Sign out and create your employer account with your work address.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              We sent a verification link to{' '}
              <span className="font-medium text-foreground">{user.email}</span>.
              Cohorts and applicant data unlock once you click it. This keeps
              candidate information away from anyone posing as an employer.
            </p>
            <ResendVerificationButton email={user.email} />
          </>
        )}
        <div className="flex justify-end">
          <SignOutButton />
        </div>
      </Card>
    </main>
  )
}
