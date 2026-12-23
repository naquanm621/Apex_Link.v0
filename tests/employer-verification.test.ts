import { describe, expect, it } from 'vitest'
import {
  emailDomain,
  employerAccess,
  isCompanyEmail,
} from '../lib/employer-verification'

describe('isCompanyEmail', () => {
  it.each(['hiring@acme-hvac.com', 'ops@bright-grid.io', 'HR@Con-Ed.COM'])(
    'accepts company address %s',
    (email) => expect(isCompanyEmail(email)).toBe(true),
  )

  it.each([
    'boss@gmail.com',
    'boss@GMAIL.com',
    'boss@yahoo.com',
    'boss@outlook.com',
    'boss@proton.me',
    'boss@mailinator.com',
    'no-at-sign',
    'boss@localhost',
  ])('rejects %s', (email) => expect(isCompanyEmail(email)).toBe(false))
})

describe('emailDomain', () => {
  it('uses the part after the LAST @ and lowercases it', () => {
    expect(emailDomain('"a@b"@Acme.com')).toBe('acme.com')
  })
})

describe('employerAccess', () => {
  const OFF = { requireEmailVerification: false }
  const ON = { requireEmailVerification: true }
  const company = (emailVerified: boolean, employerStatus: string) => ({
    email: 'h@acme.com',
    emailVerified,
    employerStatus,
  })

  describe('beta mode (email verification off)', () => {
    it('keeps a new employer pending until an admin approves', () => {
      expect(employerAccess(company(false, 'pending'), OFF)).toBe('pending')
    })

    it('unlocks an approved employer without email verification', () => {
      expect(employerAccess(company(false, 'approved'), OFF)).toBe('approved')
    })

    it('treats any unknown status as pending, not approved', () => {
      expect(employerAccess(company(true, 'APPROVED '), OFF)).toBe('pending')
    })
  })

  describe('email verification on', () => {
    it('requires the email link even when approved', () => {
      expect(employerAccess(company(false, 'approved'), ON)).toBe('unverified')
    })

    it('still requires approval after the email link', () => {
      expect(employerAccess(company(true, 'pending'), ON)).toBe('pending')
    })

    it('unlocks when verified and approved', () => {
      expect(employerAccess(company(true, 'approved'), ON)).toBe('approved')
    })
  })

  it('never unlocks a personal address, even if approved and verified', () => {
    expect(
      employerAccess(
        { email: 'h@gmail.com', emailVerified: true, employerStatus: 'approved' },
        ON,
      ),
    ).toBe('personal-domain')
  })
})
