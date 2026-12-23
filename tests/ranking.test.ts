import { describe, expect, it } from 'vitest'
import { InvalidRankingError, validateRankings } from '../lib/ranking'

const r = (applicationId: number, rank: number) => ({
  applicationId,
  rank,
  reasoning: 'test',
})

describe('validateRankings', () => {
  it('accepts a complete ranking with unique ranks 1..n', () => {
    const ok = [r(10, 2), r(11, 1), r(12, 3)]
    expect(validateRankings(ok, [10, 11, 12])).toEqual(ok)
  })

  it('rejects two applicants tied at the same rank', () => {
    expect(() => validateRankings([r(10, 1), r(11, 1)], [10, 11])).toThrow(
      'Rank 1 given to more than one applicant',
    )
  })

  it('rejects an applicationId the AI invented', () => {
    expect(() => validateRankings([r(10, 1), r(99, 2)], [10, 11])).toThrow(
      'Unknown applicationId 99',
    )
  })

  it('rejects the same applicant ranked twice', () => {
    expect(() => validateRankings([r(10, 1), r(10, 2)], [10, 11])).toThrow(
      'applicationId 10 ranked twice',
    )
  })

  it('rejects a ranking that skips an applicant', () => {
    expect(() => validateRankings([r(10, 1)], [10, 11])).toThrow(
      'Applicants not ranked: 11',
    )
  })

  it.each([0, -1, 3, 1.5])('rejects out-of-range rank %s', (bad) => {
    expect(() => validateRankings([r(10, bad), r(11, 1)], [10, 11])).toThrow(
      InvalidRankingError,
    )
  })
})
