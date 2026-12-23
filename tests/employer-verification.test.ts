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
  it('locks a company address until the link is clicked', () => {
    expect(employerAccess({ email: 'h@acme.com', emailVerified: false })).toBe(
      'unverified',
    )
  })

  it('unlocks a verified company address', () => {
    expect(employerAccess({ email: 'h@acme.com', emailVerified: true })).toBe(
      'verified',
    )
  })

  it('never unlocks a personal address, even if verified', () => {
    expect(
      employerAccess({ email: 'h@gmail.com', emailVerified: true }),
    ).toBe('personal-domain')
  })
})
