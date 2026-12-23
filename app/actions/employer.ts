'use server'

import { db } from '@/lib/db'
import {
  cohort,
  application,
  candidateProfile,
  milestone,
  notification,
  interview,
  user as userTable,
} from '@/lib/db/schema'
import { requireRole } from '@/lib/session'
import { rankApplicants } from '@/lib/ai'
import { validateRankings } from '@/lib/ranking'
import { MILESTONE_TEMPLATE } from '@/lib/tracks'
import { and, desc, eq, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function createCohort(input: {
  title: string
  trackName: string
  description: string
  location: string
  startingSalary: number
  seats: number
  durationWeeks: number
  startDate: string
  requirements: string
}) {
  const user = await requireRole('employer')

  const title = input.title.trim().slice(0, 200)
  const description = input.description.trim().slice(0, 3000)
  const location = input.location.trim().slice(0, 120)
  const salary = Math.round(Number(input.startingSalary))
  const seats = Math.round(Number(input.seats))
  const duration = Math.round(Number(input.durationWeeks))

  if (!title || !description || !location) {
    return { error: 'Title, description, and location are required.' }
  }
  if (!Number.isFinite(salary) || salary <= 0 || salary > 1000000) {
    return { error: 'Starting salary must be a positive number.' }
  }
  if (!Number.isFinite(seats) || seats < 1 || seats > 500) {
    return { error: 'Seats must be between 1 and 500.' }
  }
  if (!Number.isFinite(duration) || duration < 1 || duration > 104) {
    return { error: 'Duration must be between 1 and 104 weeks.' }
  }

  await db.insert(cohort).values({
    employerId: user.id,
    companyName: user.name,
    title,
    trackName: input.trackName,
    description,
    location,
    startingSalary: salary,
    seats,
    durationWeeks: duration,
    startDate: input.startDate ? new Date(input.startDate) : null,
    requirements: input.requirements.trim().slice(0, 2000) || null,
  })

  revalidatePath('/employer')
  return { success: true }
}

export async function toggleCohortStatus(cohortId: number) {
  const user = await requireRole('employer')
  const [c] = await db
    .select()
    .from(cohort)
    .where(and(eq(cohort.id, cohortId), eq(cohort.employerId, user.id)))
  if (!c) return { error: 'Cohort not found.' }

  await db
    .update(cohort)
    .set({ status: c.status === 'open' ? 'closed' : 'open', updatedAt: new Date() })
    .where(and(eq(cohort.id, cohortId), eq(cohort.employerId, user.id)))

  revalidatePath('/employer')
  revalidatePath(`/employer/cohorts/${cohortId}`)
  return { success: true }
}

export async function runApplicantRanking(cohortId: number) {
  const user = await requireRole('employer')

  const [c] = await db
    .select()
    .from(cohort)
    .where(and(eq(cohort.id, cohortId), eq(cohort.employerId, user.id)))
  if (!c) return { error: 'Cohort not found.' }

  const applicants = await db
    .select({
      application,
      profile: candidateProfile,
      candidate: userTable,
    })
    .from(application)
    .innerJoin(userTable, eq(application.userId, userTable.id))
    .leftJoin(candidateProfile, eq(application.userId, candidateProfile.userId))
    .where(eq(application.cohortId, cohortId))

  if (applicants.length === 0) return { error: 'No applicants to rank yet.' }

  try {
    const rankings = await rankApplicants(
      {
        title: c.title,
        trackName: c.trackName,
        description: c.description,
        requirements: c.requirements,
      },
      applicants.map((a) => ({
        applicationId: a.application.id,
        workHistory: a.profile?.workHistory ?? null,
        education: a.profile?.education ?? null,
        skills: a.profile?.skills ?? null,
        aptitudeScore: a.profile?.aptitudeScore ?? null,
      })),
    )

    // Throws (-> "AI ranking failed") unless every applicant got exactly one
    // unique rank. See lib/ranking.ts.
    validateRankings(
      rankings,
      applicants.map((a) => a.application.id),
    )
    for (const r of rankings) {
      await db
        .update(application)
        .set({
          aiRank: r.rank,
          aiRankReasoning: r.reasoning,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(application.id, r.applicationId),
            eq(application.cohortId, cohortId),
          ),
        )
    }

    revalidatePath(`/employer/cohorts/${cohortId}`)
    return { success: true }
  } catch (err) {
    console.error('Applicant ranking failed:', err)
    return { error: 'AI ranking failed. Try again.' }
  }
}

async function getOwnedApplication(employerId: string, applicationId: number) {
  const [row] = await db
    .select({ application, cohort })
    .from(application)
    .innerJoin(cohort, eq(application.cohortId, cohort.id))
    .where(
      and(eq(application.id, applicationId), eq(cohort.employerId, employerId)),
    )
  return row
}

export async function updateApplicationStatus(
  applicationId: number,
  status: 'under_review' | 'interview' | 'accepted' | 'placed' | 'rejected',
) {
  const user = await requireRole('employer')
  const row = await getOwnedApplication(user.id, applicationId)
  if (!row) return { error: 'Application not found.' }

  await db
    .update(application)
    .set({ status, updatedAt: new Date() })
    .where(eq(application.id, applicationId))

  if (status === 'accepted') {
    const existing = await db
      .select({ id: milestone.id })
      .from(milestone)
      .where(eq(milestone.applicationId, applicationId))
    if (existing.length === 0) {
      await db.insert(milestone).values(
        MILESTONE_TEMPLATE.map((m, i) => ({
          applicationId,
          title: m.title,
          description: m.description,
          orderIndex: i,
          status: i === 0 ? 'complete' : 'pending',
          completedAt: i === 0 ? new Date() : null,
        })),
      )
    }
  }

  const messages: Record<string, string> = {
    under_review: `Your application for ${row.cohort.title} is now under review.`,
    interview: `You have been moved to the interview stage for ${row.cohort.title}.`,
    accepted: `Congratulations — you were accepted into ${row.cohort.title}!`,
    placed: `You have been placed! Welcome to the team at ${row.cohort.companyName}.`,
    rejected: `Your application for ${row.cohort.title} was not selected this cycle.`,
  }

  await db.insert(notification).values({
    userId: row.application.userId,
    title: 'Application update',
    body: messages[status],
    href: '/candidate/applications',
  })

  revalidatePath(`/employer/cohorts/${row.cohort.id}`)
  revalidatePath('/employer')
  return { success: true }
}

export async function completeMilestone(milestoneId: number) {
  const user = await requireRole('employer')

  const [m] = await db
    .select({ milestone, cohort })
    .from(milestone)
    .innerJoin(application, eq(milestone.applicationId, application.id))
    .innerJoin(cohort, eq(application.cohortId, cohort.id))
    .where(and(eq(milestone.id, milestoneId), eq(cohort.employerId, user.id)))

  if (!m) return { error: 'Milestone not found.' }

  await db
    .update(milestone)
    .set({ status: 'complete', completedAt: new Date() })
    .where(eq(milestone.id, milestoneId))

  revalidatePath(`/employer/cohorts/${m.cohort.id}`)
  revalidatePath('/employer')
  return { success: true }
}

export async function scheduleInterview(input: {
  applicationId: number
  scheduledAt: string
  format: string
  notes: string
}) {
  const user = await requireRole('employer')
  const row = await getOwnedApplication(user.id, input.applicationId)
  if (!row) return { error: 'Application not found.' }

  const when = new Date(input.scheduledAt)
  if (Number.isNaN(when.getTime())) return { error: 'Invalid date.' }

  await db.insert(interview).values({
    applicationId: input.applicationId,
    userId: row.application.userId,
    employerId: user.id,
    scheduledAt: when,
    format: ['video', 'phone', 'onsite'].includes(input.format)
      ? input.format
      : 'video',
    notes: input.notes.trim().slice(0, 1000) || null,
  })

  await db
    .update(application)
    .set({ status: 'interview', updatedAt: new Date() })
    .where(eq(application.id, input.applicationId))

  await db.insert(notification).values({
    userId: row.application.userId,
    title: 'Interview scheduled',
    body: `${row.cohort.companyName} scheduled an interview for ${row.cohort.title}.`,
    href: '/candidate/applications',
  })

  revalidatePath(`/employer/cohorts/${row.cohort.id}`)
  return { success: true }
}

export async function getEmployerDashboardData() {
  const user = await requireRole('employer')

  const cohorts = await db
    .select()
    .from(cohort)
    .where(eq(cohort.employerId, user.id))
    .orderBy(desc(cohort.createdAt))

  const cohortIds = cohorts.map((c) => c.id)

  const apps = cohortIds.length
    ? await db
        .select({ application, candidate: userTable })
        .from(application)
        .innerJoin(userTable, eq(application.userId, userTable.id))
        .where(inArray(application.cohortId, cohortIds))
        .orderBy(desc(application.createdAt))
    : []

  const appIds = apps.map((a) => a.application.id)
  const milestones = appIds.length
    ? await db
        .select()
        .from(milestone)
        .where(inArray(milestone.applicationId, appIds))
        .orderBy(milestone.orderIndex)
    : []

  const notifications = await db
    .select()
    .from(notification)
    .where(eq(notification.userId, user.id))
    .orderBy(desc(notification.createdAt))

  return { user, cohorts, apps, milestones, notifications }
}

export async function getCohortDetail(cohortId: number) {
  const user = await requireRole('employer')

  const [c] = await db
    .select()
    .from(cohort)
    .where(and(eq(cohort.id, cohortId), eq(cohort.employerId, user.id)))
  if (!c) return null

  const applicants = await db
    .select({
      application,
      candidate: userTable,
      profile: candidateProfile,
    })
    .from(application)
    .innerJoin(userTable, eq(application.userId, userTable.id))
    .leftJoin(candidateProfile, eq(application.userId, candidateProfile.userId))
    .where(eq(application.cohortId, cohortId))

  const appIds = applicants.map((a) => a.application.id)
  const milestones = appIds.length
    ? await db
        .select()
        .from(milestone)
        .where(inArray(milestone.applicationId, appIds))
        .orderBy(milestone.orderIndex)
    : []

  return { cohort: c, applicants, milestones }
}
