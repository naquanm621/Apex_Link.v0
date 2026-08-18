export const TRADE_TRACKS = [
  'EV Charging Systems',
  'Data Center Operations',
  'Solar & Battery Storage',
  'Building Automation Systems',
  'Fiber & Broadband Networks',
  'Robotics & Automation',
  'Wind Energy Technology',
  'Smart Grid & Utilities',
] as const

export type TradeTrack = (typeof TRADE_TRACKS)[number]

export const APPLICATION_STATUSES = [
  'applied',
  'under_review',
  'interview',
  'accepted',
  'placed',
  'rejected',
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  under_review: 'Under Review',
  interview: 'Interview',
  accepted: 'Accepted — In Training',
  placed: 'Placed',
  rejected: 'Not Selected',
}

export const STATUS_PIPELINE: ApplicationStatus[] = [
  'applied',
  'under_review',
  'interview',
  'accepted',
  'placed',
]

export const MILESTONE_TEMPLATE = [
  {
    title: 'Enrollment confirmed',
    description: 'Sponsorship agreement signed and cohort seat secured.',
  },
  {
    title: 'Foundation coursework',
    description: 'Core theory modules and safety certification completed.',
  },
  {
    title: 'Hands-on lab phase',
    description: 'Supervised practical training on live equipment.',
  },
  {
    title: 'Certification exam',
    description: 'Industry-recognized certification exam passed.',
  },
  {
    title: 'Field placement',
    description: 'Transitioned to full-time placement with sponsor.',
  },
]
