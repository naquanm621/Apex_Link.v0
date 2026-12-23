// Rules for who may act as an employer.
//
// Picking "employer" at sign-up only records intent. Employer pages and
// server actions stay locked until the account proves it controls an inbox
// at a company domain (it clicked the verification link we emailed). This
// file has no framework imports so the rules can be unit-tested directly.

// Free / personal mailbox providers. Anyone can create an address here, so
// owning one proves nothing about working for a company.
const PERSONAL_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'ymail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'pm.me',
  'gmx.com',
  'gmx.net',
  'mail.com',
  'zoho.com',
  'yandex.com',
  'yandex.ru',
  'tutanota.com',
  'fastmail.com',
  'hey.com',
  'mailinator.com',
  'guerrillamail.com',
  'tempmail.com',
  '10minutemail.com',
])

export function emailDomain(email: string): string {
  const at = email.lastIndexOf('@')
  if (at === -1) return ''
  return email.slice(at + 1).trim().toLowerCase()
}

export function isCompanyEmail(email: string): boolean {
  const domain = emailDomain(email)
  // A real domain has at least one dot (example.com), and must not be a
  // personal mailbox provider.
  return domain.includes('.') && !PERSONAL_EMAIL_DOMAINS.has(domain)
}

export type EmployerAccess =
  | 'verified' // company domain + inbox ownership proven
  | 'unverified' // company domain, but the link has not been clicked yet
  | 'personal-domain' // can never be verified with this address

export function employerAccess(user: {
  email: string
  emailVerified: boolean
}): EmployerAccess {
  if (!isCompanyEmail(user.email)) return 'personal-domain'
  return user.emailVerified ? 'verified' : 'unverified'
}
