// Checks the AI's applicant ranking before anything is saved.
//
// The prompt asks the model to rank every applicant exactly once with unique
// ranks 1..n, but a prompt is a request, not a guarantee. A ranking with a
// tie for #1, a skipped applicant or an invented ID would mislead an employer
// making a hiring decision, so we reject it instead of saving part of it.
// The caller shows "AI ranking failed. Try again."

export type Ranking = { applicationId: number; rank: number; reasoning: string }

export class InvalidRankingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidRankingError'
  }
}

export function validateRankings(
  rankings: Ranking[],
  applicationIds: number[],
): Ranking[] {
  const expected = new Set(applicationIds)
  const seenIds = new Set<number>()
  const seenRanks = new Set<number>()

  for (const r of rankings) {
    if (!expected.has(r.applicationId)) {
      throw new InvalidRankingError(`Unknown applicationId ${r.applicationId}`)
    }
    if (seenIds.has(r.applicationId)) {
      throw new InvalidRankingError(`applicationId ${r.applicationId} ranked twice`)
    }
    if (!Number.isInteger(r.rank) || r.rank < 1 || r.rank > expected.size) {
      throw new InvalidRankingError(
        `Rank ${r.rank} is outside 1..${expected.size}`,
      )
    }
    if (seenRanks.has(r.rank)) {
      throw new InvalidRankingError(`Rank ${r.rank} given to more than one applicant`)
    }
    seenIds.add(r.applicationId)
    seenRanks.add(r.rank)
  }

  if (seenIds.size !== expected.size) {
    const missing = applicationIds.filter((id) => !seenIds.has(id))
    throw new InvalidRankingError(`Applicants not ranked: ${missing.join(', ')}`)
  }

  return rankings
}
