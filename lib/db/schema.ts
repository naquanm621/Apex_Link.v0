import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  unique,
} from 'drizzle-orm/pg-core'

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('candidate'),
  // Employers start 'pending' and only an admin can set 'approved' (see
  // scripts/employer.mjs). Ignored for candidates.
  employerStatus: text('employerStatus').notNull().default('pending'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  issuer: text('issuer').notNull().default('credential'),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- ApexLink app tables ----------------------------------------------------

export const candidateProfile = pgTable('candidate_profile', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull().unique(),
  headline: text('headline'),
  location: text('location'),
  workHistory: text('workHistory'),
  education: text('education'),
  skills: text('skills'),
  phone: text('phone'),
  aptitudeScore: integer('aptitudeScore'),
  aptitudeCompletedAt: timestamp('aptitudeCompletedAt'),
  onboardingComplete: boolean('onboardingComplete').notNull().default(false),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const aiRecommendation = pgTable('ai_recommendation', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  trackName: text('trackName').notNull(),
  matchScore: integer('matchScore').notNull(),
  reasoning: text('reasoning').notNull(),
  transferableSkills: text('transferableSkills').notNull(),
  growthOutlook: text('growthOutlook'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const cohort = pgTable('cohort', {
  id: serial('id').primaryKey(),
  employerId: text('employerId').notNull(),
  companyName: text('companyName').notNull(),
  title: text('title').notNull(),
  trackName: text('trackName').notNull(),
  description: text('description').notNull(),
  location: text('location').notNull(),
  startingSalary: integer('startingSalary').notNull(),
  seats: integer('seats').notNull(),
  durationWeeks: integer('durationWeeks').notNull(),
  startDate: timestamp('startDate'),
  requirements: text('requirements'),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const application = pgTable(
  'application',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    cohortId: integer('cohortId').notNull(),
    status: text('status').notNull().default('applied'),
    aiRank: integer('aiRank'),
    aiRankReasoning: text('aiRankReasoning'),
    coverNote: text('coverNote'),
    createdAt: timestamp('createdAt').notNull().defaultNow(),
    updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  },
  (t) => [unique().on(t.userId, t.cohortId)],
)

export const milestone = pgTable('milestone', {
  id: serial('id').primaryKey(),
  applicationId: integer('applicationId').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  orderIndex: integer('orderIndex').notNull(),
  status: text('status').notNull().default('pending'),
  completedAt: timestamp('completedAt'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const certification = pgTable('certification', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  name: text('name').notNull(),
  issuer: text('issuer').notNull(),
  issueDate: timestamp('issueDate'),
  credentialId: text('credentialId'),
  status: text('status').notNull().default('pending_review'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const notification = pgTable('notification', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  href: text('href'),
  read: boolean('read').notNull().default(false),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const interview = pgTable('interview', {
  id: serial('id').primaryKey(),
  applicationId: integer('applicationId').notNull(),
  userId: text('userId').notNull(),
  employerId: text('employerId').notNull(),
  scheduledAt: timestamp('scheduledAt').notNull(),
  format: text('format').notNull().default('video'),
  notes: text('notes'),
  status: text('status').notNull().default('scheduled'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
