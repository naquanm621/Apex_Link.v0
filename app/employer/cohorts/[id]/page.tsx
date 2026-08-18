import Link from "next/link"
import { notFound } from "next/navigation"
import { requireRole } from "@/lib/session"
import { getCohortDetail } from "@/app/actions/employer"
import { AppShell } from "@/components/app-shell"
import { RankButton, StatusActions, MilestoneCheckButton } from "@/components/employer/applicant-actions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Trophy, GraduationCap } from "lucide-react"

export default async function CohortDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await requireRole("employer")
  const { id } = await params
  const cohortId = Number(id)
  if (!Number.isInteger(cohortId)) notFound()

  const detail = await getCohortDetail(cohortId)
  if (!detail) notFound()

  const { cohort, applicants, milestones } = detail

  const ranked = [...applicants].sort((a, b) => {
    const ra = a.application.aiRank ?? Number.MAX_SAFE_INTEGER
    const rb = b.application.aiRank ?? Number.MAX_SAFE_INTEGER
    return ra - rb
  })

  const inTraining = applicants.filter((a) => a.application.status === "accepted" || a.application.status === "placed")

  return (
    <AppShell user={user}>
      <div className="flex flex-col gap-6">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-2" nativeButton={false} render={<Link href="/employer" />}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            All Cohorts
          </Button>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-sans text-2xl font-bold tracking-tight text-foreground">{cohort.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {cohort.trackName} · {cohort.location} · ${cohort.startingSalary.toLocaleString()} starting ·{" "}
                {cohort.seats} seats
              </p>
            </div>
            <RankButton cohortId={cohort.id} />
          </div>
        </div>

        <Tabs defaultValue="applicants">
          <TabsList>
            <TabsTrigger value="applicants">Applicants ({applicants.length})</TabsTrigger>
            <TabsTrigger value="training">Training Progress ({inTraining.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="applicants" className="mt-4 flex flex-col gap-4">
            {ranked.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                  No applicants yet. Your cohort is live in the candidate directory.
                </CardContent>
              </Card>
            ) : (
              ranked.map(({ application: app, candidate, profile }) => (
                <Card key={app.id}>
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {app.aiRank ? (
                          <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 font-mono text-sm font-bold text-primary">
                            #{app.aiRank}
                          </div>
                        ) : (
                          <div className="flex size-10 items-center justify-center rounded-md bg-muted font-mono text-xs text-muted-foreground">
                            —
                          </div>
                        )}
                        <div>
                          <CardTitle className="font-sans text-base">{candidate.name}</CardTitle>
                          <p className="text-xs text-muted-foreground">
                            {profile?.headline || candidate.email}
                            {profile?.aptitudeScore != null ? (
                              <span className="ml-2 font-mono">Aptitude: {profile.aptitudeScore}/100</span>
                            ) : null}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={app.status === "rejected" ? "destructive" : "secondary"}
                        className="font-mono text-[10px] uppercase"
                      >
                        {app.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    {app.aiRankReasoning ? (
                      <div className="rounded-md border border-primary/20 bg-primary/5 p-3">
                        <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary">
                          <Trophy className="size-3" aria-hidden="true" />
                          AI Assessment
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-foreground">{app.aiRankReasoning}</p>
                      </div>
                    ) : null}
                    {profile?.workHistory ? (
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {profile.workHistory}
                      </p>
                    ) : (
                      <p className="text-sm italic text-muted-foreground">No profile on file.</p>
                    )}
                    {app.coverNote ? (
                      <p className="border-l-2 border-border pl-3 text-sm italic leading-relaxed text-muted-foreground">
                        &ldquo;{app.coverNote}&rdquo;
                      </p>
                    ) : null}
                    <StatusActions applicationId={app.id} status={app.status} />
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="training" className="mt-4 flex flex-col gap-4">
            {inTraining.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                  No candidates in training yet. Approve applicants to enroll them.
                </CardContent>
              </Card>
            ) : (
              inTraining.map(({ application: app, candidate }) => {
                const ms = milestones.filter((m) => m.applicationId === app.id)
                const done = ms.filter((m) => m.status === "complete").length
                const pct = ms.length ? Math.round((done / ms.length) * 100) : 0
                const nextMilestone = ms.find((m) => m.status !== "complete")
                return (
                  <Card key={app.id}>
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <GraduationCap className="size-4" aria-hidden="true" />
                          </div>
                          <CardTitle className="font-sans text-base">{candidate.name}</CardTitle>
                        </div>
                        <span className="font-mono text-sm font-bold text-foreground">{pct}%</span>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      <Progress value={pct} aria-label={`${candidate.name} is ${pct}% through training`} />
                      <ol className="flex flex-col gap-2">
                        {ms.map((m) => (
                          <li
                            key={m.id}
                            className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                aria-hidden="true"
                                className={`size-2 rounded-full ${
                                  m.status === "complete" ? "bg-primary" : "bg-muted-foreground/30"
                                }`}
                              />
                              <div>
                                <p
                                  className={`text-sm ${
                                    m.status === "complete"
                                      ? "text-muted-foreground line-through"
                                      : "font-medium text-foreground"
                                  }`}
                                >
                                  {m.title}
                                </p>
                                {m.description ? (
                                  <p className="text-xs text-muted-foreground">{m.description}</p>
                                ) : null}
                              </div>
                            </div>
                            {m.status !== "complete" && m.id === nextMilestone?.id ? (
                              <MilestoneCheckButton milestoneId={m.id} />
                            ) : null}
                          </li>
                        ))}
                      </ol>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  )
}
