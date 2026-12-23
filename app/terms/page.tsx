import Link from 'next/link'

export const metadata = { title: 'Beta Terms | ApexLink' }

export default function TermsPage() {
  return (
    <main className="min-h-svh bg-background px-6 py-12">
      <article className="mx-auto flex max-w-2xl flex-col gap-6 text-sm leading-relaxed text-muted-foreground">
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-widest text-primary"
        >
          ApexLink
        </Link>
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Beta Terms
          </h1>
          <p className="mt-1 text-xs">Last updated December 2026</p>
        </header>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-foreground">1. This is a beta</h2>
          <p>
            ApexLink is an early MVP provided as-is for testing and feedback.
            Features may change or stop working, and data, including accounts,
            profiles and applications, may be reset without notice. Don&apos;t
            rely on ApexLink as your only record of anything.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-foreground">2. Employer accounts</h2>
          <p>
            Employer accounts must be created with a company email address and
            are reviewed by the ApexLink team before they can post cohorts or
            view applicant information. We may decline or remove an employer
            account at any time. Approved employers may use applicant
            information only to evaluate candidates for the cohort they
            applied to.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-foreground">
            3. AI recommendations and rankings
          </h2>
          <p>
            ApexLink uses AI to suggest trade tracks to candidates and to rank
            applicants for employers. These outputs are advisory: a person
            makes every hiring and admission decision. Applicant names are not
            sent to the AI ranking model, which sees only qualifications such
            as work history, education, skills and aptitude score. AI output
            can be wrong. Treat it as one input, not a verdict.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-semibold text-foreground">4. Your information</h2>
          <p>
            We store the information you enter (account details, profile,
            certifications and applications) to run the service. Candidate
            applications are visible to the approved employer running that
            cohort. Don&apos;t enter sensitive information you don&apos;t want
            an employer to see.
          </p>
        </section>

        <p className="text-xs">
          These beta terms are a plain-language summary for testers, not a
          complete legal agreement, and will be replaced before a public
          launch.
        </p>
      </article>
    </main>
  )
}
