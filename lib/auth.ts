import { betterAuth } from 'better-auth'
import { APIError } from 'better-auth/api'
import { pool } from '@/lib/db'
import { sendEmail } from '@/lib/email'
import {
  emailVerificationRequired,
  isCompanyEmail,
} from '@/lib/employer-verification'

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  // Optional second check for employers: prove they control the company
  // inbox. Off until ApexLink has a sending domain; turn on with
  // REQUIRE_EMPLOYER_EMAIL_VERIFICATION=true. Enforced in lib/session.ts.
  // Candidates are never sent a verification email.
  emailVerification: {
    sendOnSignUp: emailVerificationRequired(),
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const role = (user as { role?: string }).role
      if (role !== 'employer') return
      await sendEmail({
        to: user.email,
        subject: 'Verify your company email for ApexLink',
        text: `Hi ${user.name},\n\nConfirm this is your company email to unlock your ApexLink employer account:\n\n${url}\n\nThe link expires in 1 hour. If you did not sign up, ignore this email.`,
      })
    },
  },
  user: {
    additionalFields: {
      // `role` is chosen at sign-up, so it must accept client input. That
      // makes it untrusted: it records what the person ASKED to be. The
      // hooks below restrict its values, and lib/session.ts decides what an
      // employer can actually do.
      role: {
        type: 'string',
        defaultValue: 'candidate',
        input: true,
      },
      // 'pending' | 'approved'. input: false means sign-up and update-user
      // requests can't set it; only an admin can (scripts/employer.mjs).
      employerStatus: {
        type: 'string',
        defaultValue: 'pending',
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role ?? 'candidate'
          if (role !== 'candidate' && role !== 'employer') {
            throw new APIError('BAD_REQUEST', { message: 'Invalid role.' })
          }
          if (role === 'employer' && !isCompanyEmail(user.email)) {
            throw new APIError('BAD_REQUEST', {
              message:
                'Employer accounts need a company email address (not Gmail, Yahoo, Outlook, etc.).',
            })
          }
          // Always start pending, whatever the request contained.
          return { data: { ...user, role, employerStatus: 'pending' } }
        },
      },
      update: {
        // Nobody can switch roles after sign-up, e.g. a candidate calling
        // /api/auth/update-user with { role: 'employer' }. Throw, don't strip:
        // Better Auth MERGES a hook's returned data into the original update
        // (better-auth/dist/db/with-hooks.mjs), so omitting `role` from the
        // return value would not remove it.
        before: async (data) => {
          if ('role' in data || 'employerStatus' in data) {
            throw new APIError('FORBIDDEN', {
              message: 'Account role cannot be changed.',
            })
          }
        },
      },
    },
  },
  trustedOrigins: [
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          'https://*.vusercontent.net',
          'https://*.vercel.run',
          'https://*.v0.build',
        ]
      : []),
    ...(process.env.NODE_ENV === 'production'
      ? [
          ...(process.env.VERCEL_URL
            ? [`https://${process.env.VERCEL_URL}`]
            : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})
