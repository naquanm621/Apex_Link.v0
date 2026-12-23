# ApexLink

> **Beta MVP.** Features may change and data may be reset. See `/terms`.

An employer-sponsored certification and placement platform for tech-driven
skilled trades ("smart trades"): EV charging, data centers, solar and battery
storage, building automation, fiber, robotics, wind and smart grid.

Upfront certification costs and scattered progress tracking keep aspiring
technicians out of these jobs. On ApexLink, employers sponsor training cohorts,
and candidates get matched, trained and placed with progress tracked from
application to first day on the job.

## What it does

**Candidates**
- Build a profile (work history, education, skills) and take an aptitude quiz.
- Get the 3 best-fit trade tracks from an AI "qualification engine" that must
  ground every claim in the candidate's actual history.
- Browse open cohorts, apply, track application status, and log certifications.

**Employers**
- Sponsor cohorts for a trade track, review applicants, schedule interviews,
  move applicants through statuses, and track training milestones.
- Get an AI ranking of a cohort's applicants, with a short reason for each.

## How it's built

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router, Server Components, Server Actions), React 19 |
| UI | Tailwind CSS 4, shadcn/ui on Base UI |
| Data | PostgreSQL with Drizzle ORM (`lib/db/schema.ts`, migrations in `drizzle/`) |
| Auth | Better Auth, email + password |
| AI | Vercel AI SDK through AI Gateway, with structured output validated by Zod |
| Tests | Vitest |

## Design decisions worth knowing

**AI ranking never sees applicant names.** Names can signal gender and race,
which can bias a model. The ranking prompt gets only an application ID plus
qualifications, and results are matched back by ID (`lib/ai.ts`). NYC Local
Law 144 regulates automated tools used in hiring decisions, so this matters
beyond good practice.

**AI output is checked before it's saved.** The model's response must match a
Zod schema, and `lib/ranking.ts` then rejects any ranking that invents an
applicant, skips one, ranks one twice, or gives two applicants the same rank.
A bad ranking is never partly saved; the employer is asked to retry.

**Employers are approved by a person.** Choosing "employer" at sign-up only
records intent. Employer accounts need a company email domain (Gmail, Yahoo,
Outlook and the like are refused) and start as `pending`. Only an admin can
approve them (`pnpm employer approve <email>`); the field can't be set from
sign-up or profile updates. The gate lives in `requireRole('employer')`
(`lib/session.ts`), which every employer page and server action calls, so it
can't be skipped by calling an action directly. Roles can't be changed after
sign-up (`lib/auth.ts`).

Emailed verification of the company inbox is built in but switched off for
the beta, because it needs a sending domain. Setting
`REQUIRE_EMPLOYER_EMAIL_VERIFICATION=true` turns it on as an extra check on
top of approval, with no code changes.

**Ownership checks on every employer action.** Each server action confirms
the signed-in employer owns the cohort or application before reading or
changing it.

## Run it locally

Requires Node.js 22+, pnpm, and a PostgreSQL database (local or Neon).

```bash
pnpm install
cp .env.example .env.local   # then fill in DATABASE_URL and BETTER_AUTH_SECRET
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000. New employer accounts wait for approval:

```bash
pnpm employer list                       # employers and their status
pnpm employer approve hiring@company.com # unlock one
pnpm employer revoke hiring@company.com  # lock it again
```

The AI features need `AI_GATEWAY_API_KEY` locally.

## Checks

```bash
pnpm typecheck   # TypeScript
pnpm test        # unit tests: AI ranking validation, employer email rules
pnpm build       # production build
```
