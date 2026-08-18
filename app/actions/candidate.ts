'use server'

import { db } from '@/lib/db'
import {
  candidateProfile,
  aiRecommendation,
  cohort,
  application,
  certification,
  notification,
  milestone,
  interview,
} from '@/lib/db/schema'
import { requireRole, requireUser } from '@/lib/session'
import { generateTrackRecommendations } from '@/lib/ai'
import { and, desc, eq, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

export async function saveProfile(input: {
  headline: string
  location: string
  workHistory: string
  education: string
  skills: string
  phone: string
}) {
  const user = await requireRole('candidate')

  const headline = input.headline.trim().slice(0, 200)
  const location = input.location.trim().slice(0, 120)
  const workHistory = input.workHistory.trim().slice(0, 5000)
  const education = input.education.trim().slice(0, 2000)
  const skills = input.skills.trim().slice(0, 2000)
  const phone = input.phone.trim().slice(0, 40)

  if (!workHistory) {
    return { error: 'Work history is required for AI qualification.' }
  }

  await db
    .insert(candidateProfile)
    .values({
      userId: user.id,
      headline,
      location,
      workHistory,
      education,
      skills,
      phone,
      onboardingComplete: true,
    })
    .onConflictDoUpdate({
      target: candidateProfile.userId,
      set: {
        headline,
        location,
        workHistory,
        education,
        skills,
        phone,
        onboardingComplete: true,
        updatedAt: new Date(),
      },
    })

  revalidatePath('/candidate')
  return { success: true }
}

export async function runQualificationEngine() {
  const user = await requireRole('candidate')

  const [profile] = await db
    .select()
    .from(candidateProfile)
    .where(eq(candidateProfile.userId, user.id))

  if (!profile?.workHistory) {
    return { error: 'Complete your profile before running the engine.' }
  }

  try {
    const recommendations = await generateTrackRecommendations({
      workHistory: profile.workHistory,
      education: profile.education ?? '',
      skills: profile.skills ?? '',
    })

    await db
      .delete(aiRecommendation)
      .where(eq(aiRecommendation.userId, user.id))

    await db.insert(aiRecommendation).values(
      recommendations.map((r) => ({
        userId: user.id,
        trackName: r.trackName,
        matchScore: Math.round(r.matchScore),
        reasoning: r.reasoning,
        transferableSkills: JSON.stringify(r.transferableSkills),
        growthOutlook: r.growthOutlook,
      })),
    )

    revalidatePath('/candidate')
    return { success: true }
  } catch (err) {
    console.error('Qualification engine failed:', err)
    return { error: 'The qualification engine hit a snag. Try again.' }
  }
}

export async function saveAptitudeScore(score: number) {
  const user = await requireRole('candidate')
  const clamped = Math.max(0, Math.min(100, Math.round(score)))

  await db
    .update(candidateProfile)
    .set({
      aptitudeScore: clamped,
      aptitudeCompletedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(candidateProfile.userId, user.id))

  revalidatePath('/candidate')
  return { success: true }
}

export async function applyToCohort(cohortId: number, coverNote: string) {
  const user = await requireRole('candidate')

  const [target] = await db
    .select()
    .from(cohort)
    .where(and(eq(cohort.id, cohortId), eq(cohort.status, 'open')))

  if (!target) return { error: 'This cohort is no longer accepting applicants.' }

  const [profile] = await db
    .select()
    .from(candidateProfile)
    .where(eq(candidateProfile.userId, user.id))

  if (!profile?.onboardingComplete) {
    return { error: 'Complete your profile before applying.' }
  }

  try {
    await db.insert(application).values({
      userId: user.id,
      cohortId,
      coverNote: coverNote.trim().slice(0, 2000),
    })
  } catch {
    return { error: 'You have already applied to this cohort.' }
  }

  if (target.employerId !== 'seed-employer') {
    await db.insert(notification).values({
      userId: target.employerId,
      title: 'New applicant',
      body: `${user.name} applied to ${target.title}.`,
      href: `/employer/cohorts/${cohortId}`,
    })
  }

  revalidatePath('/candidate')
  revalidatePath('/candidate/directory')
  return { success: true }
}

export async function getCandidateDashboardData() {
  const user = await requireRole('candidate')

  const [profile] = await db
    .select()
    .from(candidateProfile)
    .where(eq(candidateProfile.userId, user.id))

  const recommendations = await db
    .select()
    .from(aiRecommendation)
    .where(eq(aiRecommendation.userId, user.id))
    .orderBy(desc(aiRecommendation.matchScore))

  const apps = await db
    .select({
      application,
      cohort,
    })
    .from(application)
    .innerJoin(cohort, eq(application.cohortId, cohort.id))
    .where(eq(application.userId, user.id))
    .orderBy(desc(application.createdAt))

  const appIds = apps.map((a) => a.application.id)
  const milestones = appIds.length
    ? await db
        .select()
        .from(milestone)
        .where(inArray(milestone.applicationId, appIds))
        .orderBy(milestone.orderIndex)
    : []

  const certs = await db
    .select()
    .from(certification)
    .where(eq(certification.userId, user.id))
    .orderBy(desc(certification.createdAt))

  const interviews = await db
    .select()
    .from(interview)
    .where(eq(interview.userId, user.id))
    .orderBy(interview.scheduledAt)

  const notifications = await db
    .select()
    .from(notification)
    .where(eq(notification.userId, user.id))
    .orderBy(desc(notification.createdAt))

  return { user, profile, recommendations, apps, milestones, certs, interviews, notifications }
}

export async function getMyApplications() {
  const user = await requireRole('candidate')

  return db
    .select({ application, cohort })
    .from(application)
    .innerJoin(cohort, eq(application.cohortId, cohort.id))
    .where(eq(application.userId, user.id))
    .orderBy(desc(application.createdAt))
}

export async function addCertification(input: {
  name: string
  issuer: string
  credentialId: string
  issueDate: string
}) {
  const user = await requireRole('candidate')

  const name = input.name.trim().slice(0, 200)
  const issuer = input.issuer.trim().slice(0, 200)
  if (!name || !issuer) return { error: 'Name and issuer are required.' }

  await db.insert(certification).values({
    userId: user.id,
    name,
    issuer,
    credentialId: input.credentialId.trim().slice(0, 120) || null,
    issueDate: input.issueDate ? new Date(input.issueDate) : null,
  })

  revalidatePath('/candidate/certifications')
  return { success: true }
}

export async function markNotificationsRead() {
  const user = await requireUser()
  await db
    .update(notification)
    .set({ read: true })
    .where(eq(notification.userId, user.id))
  revalidatePath('/candidate')
  revalidatePath('/employer')
  return { success: true }
}
