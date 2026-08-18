import Link from "next/link"
import { getEmployerDashboardData } from "@/app/actions/employer"
import { AppShell } from "@/components/app-shell"
import { CohortForm } from "@/components/employer/cohort-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Users, Briefcase, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react"

export default async function EmployerDashboard() {
  const { user, cohorts, apps, milestones } = await getEmployerDashboardData()

  const totalApplicants = apps.length
  const inTraining = apps.filter((a) => a.application.status === "accepted").length
  const placed = apps.filter((a) => a.application.status === "placed").length

  // At-risk: accepted candidates whose milestone progress is below 40%
  const atRisk = apps.filter((a) => {
    if (a.application.status !== "accepted") return false
    const ms = milestones.filter((m) => m.applicationId === a.application.id)
    if (ms.length === 0) return false
    const done = ms.filter((m) => m.status === "complete").length
    return done / ms.length < 0.4
  }).length

  const stats = [
    { label: "Active Cohorts", value: cohorts.filter((c) => c.status === "open").length, icon: Briefcase },
    { label: "Total Applicants", value: totalApplicants, icon: Users },
    { label: "In Training", value: inTraining, icon: TrendingUp },
    { label: "At-Risk Trainees", value: atRisk, icon: AlertTriangle },
  ]

  return (
    <AppShell user={user}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-sans text-2xl font-bold tracking-tight text-foreground">Talent Pipeline</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sponsor cohorts, review AI-ranked candidates, and track training milestones.
            </p>
          </div>
          <CohortForm />
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-4 py-5">
                <div
                  className={`flex size-10 items-center justify-center rounded-md ${
                    s.label === "At-Risk Trainees" && s.value > 0
                      ? "bg-destructive/10 text-destructive"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <s.icon className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <section aria-labelledby="cohorts-heading" className="flex flex-col gap-4">
          <h2 id="cohorts-heading" className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Your Cohorts
          </h2>
          {cohorts.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                <p className="text-sm text-muted-foreground">
                  No cohorts yet. Create your first sponsored certification pathway to start receiving applicants.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {cohorts.map((c) => {
                const cohortApps = apps.filter((a) => a.application.cohortId === c.id)
                const fillPct = Math.min(100, Math.round((cohortApps.length / c.seats) * 100))
                return (
                  <Card key={c.id} className="flex flex-col">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <CardTitle className="font-sans text-base">{c.title}</CardTitle>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {c.trackName} · {c.location} · {c.durationWeeks} wks
                          </p>
                        </div>
                        <Badge
                          variant={c.status === "open" ? "default" : "secondary"}
                          className="font-mono text-[10px] uppercase"
                        >
                          {c.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-end gap-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Applicant volume</span>
                          <span className="font-mono text-foreground">
                            {cohortApps.length} / {c.seats} seats
                          </span>
                        </div>
                        <Progress value={fillPct} aria-label={`${fillPct}% of seats have applicants`} />
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="self-start"
                        nativeButton={false} render={<Link href={`/employer/cohorts/${c.id}`} />}
                      >
                        Review Applicants
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}
