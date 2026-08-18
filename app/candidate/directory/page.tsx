import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/session'
import { db } from '@/lib/db'
import {
  cohort,
  application,
  candidateProfile,
  notification,
  aiRecommendation,
} from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { AppShell } from '@/components/app-shell'
import { ApplyDialog } from '@/components/candidate/apply-dialog'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, Clock, Users } from 'lucide-react'

export default async function DirectoryPage() {
  const user = await getSessionUser()
  if (!user) redirect('/sign-in')
  if (user.role !== 'candidate') redirect('/employer')

  const [cohorts, myApps, [profile], recommendations, notifications] =
    await Promise.all([
      db
        .select()
        .from(cohort)
        .where(eq(cohort.status, 'open'))
        .orderBy(desc(cohort.createdAt)),
      db
        .select({ cohortId: application.cohortId })
        .from(application)
        .where(eq(application.userId, user.id)),
      db
        .select()
        .from(candidateProfile)
        .where(eq(candidateProfile.userId, user.id)),
      db
        .select({ trackName: aiRecommendation.trackName })
        .from(aiRecommendation)
        .where(eq(aiRecommendation.userId, user.id)),
      db
        .select()
        .from(notification)
        .where(eq(notification.userId, user.id))
        .orderBy(desc(notification.createdAt)),
    ])

  const appliedIds = new Set(myApps.map((a) => a.cohortId))
  const recommendedTracks = new Set(recommendations.map((r) => r.trackName))

  const sorted = [...cohorts].sort((a, b) => {
    const aRec = recommendedTracks.has(a.trackName) ? 1 : 0
    const bRec = recommendedTracks.has(b.trackName) ? 1 : 0
    return bRec - aRec
  })

  return (
    <AppShell user={user} notifications={notifications}>
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Sponsorship Directory
          </p>
          <h1 className="text-2xl font-semibold text-foreground text-balance">
            Employer-paid cohorts, open now
          </h1>
          <p className="text-sm text-muted-foreground">
            Every listing is fully sponsored — zero tuition, guaranteed
            placement track. Cohorts matching your AI-mapped tracks are listed
            first.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {sorted.map((c) => {
            const isMatch = recommendedTracks.has(c.trackName)
            return (
              <Card key={c.id} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-semibold text-foreground text-pretty">
                        {c.title}
                      </h2>
                      {isMatch && (
                        <Badge className="bg-primary/15 text-primary border-primary/30 text-xs">
                          AI match
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">
                      {c.companyName} · {c.trackName}
                    </p>
                  </div>
                  <span className="font-mono text-primary shrink-0">
                    ${(c.startingSalary / 1000).toFixed(0)}k
                  </span>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {c.description}
                </p>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-mono">
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" aria-hidden /> {c.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" aria-hidden /> {c.durationWeeks}{' '}
                    weeks
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="size-3" aria-hidden /> {c.seats} seats
                  </span>
                </div>

                {c.requirements && (
                  <p className="text-xs text-muted-foreground">
                    <span className="text-foreground font-medium">
                      Requirements:
                    </span>{' '}
                    {c.requirements}
                  </p>
                )}

                <div className="mt-auto pt-2">
                  <ApplyDialog
                    cohortId={c.id}
                    cohortTitle={c.title}
                    alreadyApplied={appliedIds.has(c.id)}
                    profileComplete={Boolean(profile?.onboardingComplete)}
                  />
                </div>
              </Card>
            )
          })}
        </div>

        {sorted.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-sm text-muted-foreground">
              No open cohorts right now. Check back soon.
            </p>
          </Card>
        )}
      </div>
    </AppShell>
  )
}
