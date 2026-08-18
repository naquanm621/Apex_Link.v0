import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/session'
import { getCandidateDashboardData } from '@/app/actions/candidate'
import { AppShell } from '@/components/app-shell'
import { AptitudeQuiz } from '@/components/candidate/aptitude-quiz'
import { StatusTracker } from '@/components/status-tracker'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowRight, Zap } from 'lucide-react'

export default async function CandidateDashboard() {
  const sessionUser = await getSessionUser()
  if (!sessionUser) redirect('/sign-in')
  if (sessionUser.role !== 'candidate') redirect('/employer')

  const { profile, recommendations, apps, interviews, notifications } =
    await getCandidateDashboardData()

  if (!profile?.onboardingComplete) redirect('/candidate/onboarding')

  const activeApps = apps.filter((a) => a.application.status !== 'rejected')
  const upcomingInterviews = interviews.filter(
    (i) => i.status === 'scheduled' && new Date(i.scheduledAt) > new Date(),
  )

  return (
    <AppShell user={sessionUser} notifications={notifications}>
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            Candidate Console
          </p>
          <h1 className="text-2xl font-semibold text-foreground text-balance">
            {sessionUser.name.split(' ')[0]}, your pathway is live
          </h1>
          {profile.headline && (
            <p className="text-sm text-muted-foreground">{profile.headline}</p>
          )}
        </header>

        <section aria-labelledby="ai-tracks" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2
              id="ai-tracks"
              className="text-sm font-mono uppercase tracking-widest text-muted-foreground"
            >
              AI-mapped trade tracks
            </h2>
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/candidate/onboarding" />}>
              Update profile <ArrowRight className="size-3.5" aria-hidden />
            </Button>
          </div>
          {recommendations.length === 0 ? (
            <Card className="p-6">
              <p className="text-sm text-muted-foreground">
                No AI recommendations yet.{' '}
                <Link
                  href="/candidate/onboarding"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Complete your profile
                </Link>{' '}
                to run the Qualification Engine.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {recommendations.map((rec) => {
                const skills: string[] = JSON.parse(rec.transferableSkills)
                return (
                  <Card key={rec.id} className="p-5 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-foreground text-pretty">
                        {rec.trackName}
                      </h3>
                      <span className="font-mono text-lg text-primary shrink-0">
                        {rec.matchScore}
                        <span className="text-xs text-muted-foreground">
                          /100
                        </span>
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {rec.reasoning}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((s) => (
                        <Badge key={s} variant="secondary" className="text-xs">
                          {s}
                        </Badge>
                      ))}
                    </div>
                    {rec.growthOutlook && (
                      <p className="text-xs text-muted-foreground flex items-start gap-1.5 mt-auto">
                        <Zap
                          className="size-3.5 text-primary shrink-0 mt-0.5"
                          aria-hidden
                        />
                        {rec.growthOutlook}
                      </p>
                    )}
                  </Card>
                )
              })}
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <section
            aria-labelledby="active-apps"
            className="lg:col-span-2 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2
                id="active-apps"
                className="text-sm font-mono uppercase tracking-widest text-muted-foreground"
              >
                Active applications
              </h2>
              <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/candidate/directory" />}>
                Browse cohorts <ArrowRight className="size-3.5" aria-hidden />
              </Button>
            </div>
            {activeApps.length === 0 ? (
              <Card className="p-6">
                <p className="text-sm text-muted-foreground">
                  No applications yet. The directory has{' '}
                  <Link
                    href="/candidate/directory"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    open sponsored cohorts
                  </Link>{' '}
                  waiting.
                </p>
              </Card>
            ) : (
              <div className="flex flex-col gap-4">
                {activeApps.slice(0, 3).map(({ application: app, cohort }) => (
                  <Card key={app.id} className="p-5 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-foreground">
                          {cohort.title}
                        </h3>
                        <p className="text-xs text-muted-foreground font-mono">
                          {cohort.companyName} · {cohort.location}
                        </p>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs">
                        ${(cohort.startingSalary / 1000).toFixed(0)}k
                      </Badge>
                    </div>
                    <StatusTracker status={app.status} />
                  </Card>
                ))}
                {activeApps.length > 3 && (
                  <Link
                    href="/candidate/applications"
                    className="text-sm text-primary underline-offset-4 hover:underline"
                  >
                    View all {activeApps.length} applications
                  </Link>
                )}
              </div>
            )}
          </section>

          <div className="flex flex-col gap-6">
            <AptitudeQuiz existingScore={profile.aptitudeScore} />

            <section aria-labelledby="interviews-heading">
              <Card className="p-6 flex flex-col gap-3">
                <h3
                  id="interviews-heading"
                  className="font-semibold text-foreground"
                >
                  Upcoming interviews
                </h3>
                {upcomingInterviews.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    None scheduled.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {upcomingInterviews.map((i) => (
                      <li
                        key={i.id}
                        className="text-sm text-foreground flex flex-col"
                      >
                        <span className="font-mono text-xs text-primary">
                          {new Date(i.scheduledAt).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="text-muted-foreground text-xs capitalize">
                          {i.format} interview
                          {i.notes ? ` — ${i.notes}` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
