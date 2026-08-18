import { generateText, Output } from 'ai'
import { z } from 'zod'
import { TRADE_TRACKS } from '@/lib/tracks'

const MODEL = 'openai/gpt-5.4-mini'

const recommendationSchema = z.object({
  recommendations: z
    .array(
      z.object({
        trackName: z.enum(TRADE_TRACKS),
        matchScore: z
          .number()
          .min(0)
          .max(100)
          .describe('Match strength from 0-100'),
        reasoning: z
          .string()
          .describe(
            'Two to three sentences explaining why this track fits, referencing specific experience',
          ),
        transferableSkills: z
          .array(z.string())
          .min(2)
          .max(6)
          .describe('Specific skills from their history that transfer'),
        growthOutlook: z
          .string()
          .describe('One sentence on demand and career trajectory'),
      }),
    )
    .min(3)
    .max(3),
})

export type TrackRecommendation = z.infer<
  typeof recommendationSchema
>['recommendations'][number]

export async function generateTrackRecommendations(profile: {
  workHistory: string
  education: string
  skills: string
}): Promise<TrackRecommendation[]> {
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: recommendationSchema }),
    prompt: `You are the ApexLink Qualification Engine. ApexLink places candidates into employer-sponsored certification cohorts for tech-driven skilled trades ("smart trades").

Analyze this candidate and recommend exactly the 3 best-fit smart-trade tracks from the allowed list, ranked from strongest to weakest match. Ground every claim in their actual history — never invent experience.

Work history:
${profile.workHistory}

Education:
${profile.education || 'Not provided'}

Self-reported skills:
${profile.skills || 'Not provided'}`,
  })
  return output.recommendations
}

const rankingSchema = z.object({
  rankings: z.array(
    z.object({
      applicationId: z.number(),
      rank: z.number().min(1).describe('1 is the strongest applicant'),
      reasoning: z
        .string()
        .describe(
          'One to two sentences on fit for this specific cohort, citing their background',
        ),
    }),
  ),
})

export async function rankApplicants(
  cohort: { title: string; trackName: string; description: string; requirements: string | null },
  applicants: {
    applicationId: number
    name: string
    workHistory: string | null
    education: string | null
    skills: string | null
    aptitudeScore: number | null
  }[],
): Promise<{ applicationId: number; rank: number; reasoning: string }[]> {
  const { output } = await generateText({
    model: MODEL,
    output: Output.object({ schema: rankingSchema }),
    prompt: `You are the ApexLink applicant-ranking engine. Rank ALL of the following applicants for this employer-sponsored cohort. Every applicationId given must appear exactly once in the output with a unique rank starting at 1.

Cohort: ${cohort.title} (${cohort.trackName})
Description: ${cohort.description}
Requirements: ${cohort.requirements || 'None specified'}

Applicants:
${applicants
  .map(
    (a) => `- applicationId ${a.applicationId}: ${a.name}
  Work history: ${a.workHistory || 'Not provided'}
  Education: ${a.education || 'Not provided'}
  Skills: ${a.skills || 'Not provided'}
  Aptitude score: ${a.aptitudeScore ?? 'Not taken'} / 100`,
  )
  .join('\n')}`,
  })
  return output.rankings
}
