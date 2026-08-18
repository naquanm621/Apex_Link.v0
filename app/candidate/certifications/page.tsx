import { requireRole } from "@/lib/session"
import { db } from "@/lib/db"
import { certification, interview, cohort, application } from "@/lib/db/schema"
import { desc, eq } from "drizzle-orm"
import { AppShell } from "@/components/app-shell"
import { CertForm } from "@/components/candidate/cert-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Award, CalendarClock, Video } from "lucide-react"

export default async function CertificationsPage() {
  const user = await requireRole("candidate")

  const certs = await db
    .select()
    .from(certification)
    .where(eq(certification.userId, user.id))
    .orderBy(desc(certification.createdAt))

  const interviews = await db
    .select({ interview, cohort })
    .from(interview)
    .innerJoin(application, eq(interview.applicationId, application.id))
    .innerJoin(cohort, eq(application.cohortId, cohort.id))
    .where(eq(interview.userId, user.id))
    .orderBy(interview.scheduledAt)

  const statusVariant = (status: string) =>
    status === "verified" ? "default" : status === "rejected" ? "destructive" : "secondary"

  return (
    <AppShell user={user}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-sans text-2xl font-bold tracking-tight text-foreground">
              Certifications &amp; Interviews
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your credentials and upcoming interviews in one place.
            </p>
          </div>
          <CertForm />
        </div>

        <section aria-labelledby="certs-heading" className="flex flex-col gap-4">
          <h2 id="certs-heading" className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Credentials
          </h2>
          {certs.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No certifications on file. Add your first credential above.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {certs.map((cert) => (
                <Card key={cert.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                          <Award className="size-4" aria-hidden="true" />
                        </div>
                        <div>
                          <CardTitle className="font-sans text-sm">{cert.name}</CardTitle>
                          <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                        </div>
                      </div>
                      <Badge variant={statusVariant(cert.status)} className="font-mono text-[10px] uppercase">
                        {cert.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex items-center gap-4 text-xs text-muted-foreground">
                    {cert.credentialId ? <span className="font-mono">ID: {cert.credentialId}</span> : null}
                    {cert.issueDate ? (
                      <span>
                        Issued{" "}
                        {new Date(cert.issueDate).toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="interviews-heading" className="flex flex-col gap-4">
          <h2
            id="interviews-heading"
            className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground"
          >
            Scheduled Interviews
          </h2>
          {interviews.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No interviews scheduled yet. They appear here once an employer moves you forward.
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {interviews.map(({ interview: iv, cohort: c }) => (
                <Card key={iv.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Video className="size-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {c.title} — {c.companyName}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarClock className="size-3.5" aria-hidden="true" />
                          {new Date(iv.scheduledAt).toLocaleString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                      {iv.format} · {iv.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  )
}
