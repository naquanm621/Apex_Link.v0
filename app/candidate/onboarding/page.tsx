import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/session'
import { db } from '@/lib/db'
import { candidateProfile, notification } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { AppShell } from '@/components/app-shell'
import { ProfileForm } from '@/components/candidate/profile-form'

export default async function OnboardingPage() {
  const user = await getSessionUser()
  if (!user) redirect('/sign-in')
  if (user.role !== 'candidate') redirect('/employer')

  const [profile] = await db
    .select()
    .from(candidateProfile)
    .where(eq(candidateProfile.userId, user.id))

  const notifications = await db
    .select()
    .from(notification)
    .where(eq(notification.userId, user.id))
    .orderBy(desc(notification.createdAt))

  return (
    <AppShell user={user} notifications={notifications}>
      <div className="flex flex-col gap-6 max-w-3xl mx-auto">
        <header className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {profile ? 'Profile' : 'Step 1 of 1'}
          </p>
          <h1 className="text-2xl font-semibold text-foreground text-balance">
            {profile
              ? 'Update your profile'
              : 'Tell the engine who you are'}
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            When you save, the AI Qualification Engine maps your background to
            the three strongest smart-trade tracks and scores each match.
          </p>
        </header>
        <ProfileForm profile={profile ?? null} />
      </div>
    </AppShell>
  )
}
