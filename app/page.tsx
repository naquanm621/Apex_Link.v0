import Link from "next/link"
import Image from "next/image"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { BetaNotice } from "@/components/beta-notice"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Zap, Cpu, ShieldCheck, ArrowRight } from "lucide-react"

const PILLARS = [
  {
    icon: Cpu,
    title: "AI Qualification Engine",
    body: "Your work history is mapped to high-growth smart-trade tracks with a transparent match score and reasoning — not a black box.",
  },
  {
    icon: Zap,
    title: "Zero-Cost Sponsorship",
    body: "Employers fund every certification up front. You never see a tuition bill; they secure committed talent before day one.",
  },
  {
    icon: ShieldCheck,
    title: "Guaranteed Pipeline",
    body: "Every cohort ends in placement. Milestones are tracked from enrollment through your first day on the job.",
  },
]

export default async function LandingPage() {
  const user = await getSessionUser()
  if (user) redirect(user.role === "employer" ? "/employer" : "/candidate")

  return (
    <div className="min-h-svh bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <p className="font-sans text-lg font-bold tracking-tight text-foreground">
          Apex<span className="text-primary">Link</span>
        </p>
        <nav className="flex items-center gap-2" aria-label="Primary">
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/sign-in" />}>
            Sign In
          </Button>
          <Button size="sm" nativeButton={false} render={<Link href="/sign-up" />}>
            Get Started
          </Button>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-6">
        <BetaNotice />
      </div>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col items-start gap-6">
            <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-widest">
              The Trade Wind Initiative
            </Badge>
            <h1 className="text-balance font-sans text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
              The skilled trades went high-tech. Your career should too.
            </h1>
            <p className="max-w-lg text-pretty leading-relaxed text-muted-foreground">
              ApexLink connects displaced and transitioning workers to employer-sponsored certification
              pathways in EV infrastructure, data centers, solar, robotics, and more. AI maps your
              experience to the right track. Employers pay for everything. You graduate into a job.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" nativeButton={false} render={<Link href="/sign-up" />}>
                Find My Track
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="secondary" nativeButton={false} render={<Link href="/sign-up" />}>
                Sponsor a Cohort
              </Button>
            </div>
            <dl className="mt-2 flex gap-8">
              <div>
                <dt className="text-xs text-muted-foreground">Median starting salary</dt>
                <dd className="font-mono text-xl font-bold text-foreground">$66,300</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Cost to candidates</dt>
                <dd className="font-mono text-xl font-bold text-primary">$0</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Avg. time to placement</dt>
                <dd className="font-mono text-xl font-bold text-foreground">16 wks</dd>
              </div>
            </dl>
          </div>
          <div className="relative overflow-hidden rounded-lg border border-border">
            <Image
              src="/images/hero-technician.png"
              alt="Technician inspecting a DC fast-charging station at a modern EV depot"
              width={880}
              height={660}
              priority
              className="h-auto w-full object-cover"
            />
          </div>
        </section>

        <section aria-labelledby="pillars-heading" className="border-t border-border bg-card/50">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2
              id="pillars-heading"
              className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground"
            >
              How it works
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {PILLARS.map((p) => (
                <div key={p.title} className="flex flex-col gap-3">
                  <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <p.icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-sans text-base font-semibold text-foreground">{p.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-muted-foreground">
          <p>ApexLink — The Trade Wind Initiative</p>
          <p className="font-mono">Certify. Place. Repeat.</p>
        </div>
      </footer>
    </div>
  )
}
