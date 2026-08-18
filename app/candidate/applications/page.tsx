import { requireRole } from "@/lib/session"
import { getMyApplications } from "@/app/actions/candidate"
import { AppShell } from "@/components/app-shell"
import { StatusTracker } from "@/components/status-tracker"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { MapPin, Building2, CalendarClock } from "lucide-react"

export default async function ApplicationsPage() {
  const user = await requireRole("candidate")
  const applications = await getMyApplications()

  return (
    <AppShell user={user}>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-foreground">My Applications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track every sponsorship application from submission to placement.
          </p>
        </div>

        {applications.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
              <p className="text-sm text-muted-foreground">You haven&apos;t applied to any cohorts yet.</p>
              <Button nativeButton={false} render={<Link href="/candidate/directory" />}>
                Browse Sponsorship Directory
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {applications.map(({ application, cohort }) => (
              <Card key={application.id}>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <CardTitle className="font-sans text-base">{cohort?.title ?? "Cohort"}</CardTitle>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Building2 className="size-3.5" aria-hidden="true" />
                          {cohort?.companyName}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3.5" aria-hidden="true" />
                          {cohort?.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarClock className="size-3.5" aria-hidden="true" />
                          Applied{" "}
                          {new Date(application.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <Badge variant={application.status === "denied" ? "destructive" : "secondary"} className="font-mono text-xs uppercase">
                      {application.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <StatusTracker status={application.status} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
